const express = require('express');
const { predictAccident } = require('../services/mlService');

const router = express.Router();

// Create incident from ML prediction
router.post('/predict', async (req, res) => {
  try {
    const sensorData = req.body;

    // Validate input
    if (sensorData.speed_before === undefined || sensorData.impact === undefined) {
      return res.status(400).json({ error: 'Missing required sensor data' });
    }

    // Get ML prediction
    const prediction = await predictAccident(sensorData);

    // If accident detected, create incident
    let incident = null;
    if (prediction.accident) {
      const incidentId = `INC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      incident = {
        id: incidentId,
        created_at: new Date(),
        status: 'detected',
        severity: prediction.severity,
        location: sensorData.location || { lat: 0, lng: 0 },
        sensor_data: sensorData,
        ml_confidence: prediction.probability,
        messages: [],
        responder_assigned: null,
        hospital_assigned: null,
        sla_timer: 300, // 5 minutes SLA
        user_confirmed: false,
        user_confirmed_safe: false,
        auto_alert_triggered: false,
        auto_alert_time: null,
      };

      global.incidents.set(incidentId, incident);

      // Broadcast to all connected clients
      const io = req.app.get('io');
      io.emit('incident_detected', incident);
      io.emit('command_dashboard_update', {
        incident_id: incidentId,
        status: 'Detected',
        severity: prediction.severity,
        timestamp: new Date(),
      });

      console.log(`🚨 ACCIDENT DETECTED - ID: ${incidentId} | Severity: ${prediction.severity}`);
    }

    res.json({
      ...prediction,
      incident_id: incident?.id || null,
      incident: incident || null,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get incident details
router.get('/:id', (req, res) => {
  const incident = global.incidents.get(req.params.id);

  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }

  res.json(incident);
});

// Update incident status
router.patch('/:id/status', (req, res) => {
  const incident = global.incidents.get(req.params.id);

  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }

  const { status, user_confirmed_safe, auto_alert_triggered } = req.body;

  if (status) incident.status = status;
  if (user_confirmed_safe !== undefined) {
    incident.user_confirmed_safe = user_confirmed_safe;
    incident.user_confirmed = true;
  }
  if (auto_alert_triggered !== undefined) {
    incident.auto_alert_triggered = auto_alert_triggered;
    incident.auto_alert_time = new Date();
    incident.status = 'alert_sent';
  }

  global.incidents.set(req.params.id, incident);

  // Broadcast update
  const io = req.app.get('io');
  io.emit('incident_updated', incident);
  io.emit('command_dashboard_update', {
    incident_id: req.params.id,
    status: incident.status,
    severity: incident.severity,
    auto_alert_triggered: incident.auto_alert_triggered,
    timestamp: new Date(),
  });

  res.json(incident);
});

// Assign responder to incident
router.post('/:id/assign-responder', (req, res) => {
  const incident = global.incidents.get(req.params.id);

  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }

  const { responder_id } = req.body;
  incident.responder_assigned = responder_id;
  incident.status = 'responder_assigned';

  global.incidents.set(req.params.id, incident);

  const io = req.app.get('io');
  io.emit('incident_updated', incident);
  io.emit('command_dashboard_update', {
    incident_id: req.params.id,
    status: 'Responder Assigned',
    responder_id,
    timestamp: new Date(),
  });

  res.json(incident);
});

// Get all incidents
router.get('/', (req, res) => {
  const incidentList = Array.from(global.incidents.values()).sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );

  res.json(incidentList);
});

// Send message to incident (real-time chat)
router.post('/:id/messages', (req, res) => {
  const incident = global.incidents.get(req.params.id);

  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }

  const { sender_id, sender_role, text } = req.body;

  const message = {
    id: `MSG-${Date.now()}`,
    sender_id,
    sender_role,
    text,
    timestamp: new Date(),
  };

  incident.messages.push(message);
  global.incidents.set(req.params.id, incident);

  const io = req.app.get('io');
  io.to(req.params.id).emit('new_message', { incident_id: req.params.id, message });

  res.json(message);
});

module.exports = router;
