const express = require('express');

const router = express.Router();

// Get all responders
router.get('/', (req, res) => {
  const responderList = Array.from(global.responders.values());
  res.json(responderList);
});

// Register responder
router.post('/register', (req, res) => {
  try {
    const { name, phone, location, ambulance_id, hospital_id, specialization } = req.body;

    if (!name || !phone || !ambulance_id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const responderId = `RESP-${Date.now()}`;
    const responder = {
      id: responderId,
      name,
      phone,
      ambulance_id,
      hospital_id: hospital_id || null,
      specialization: specialization || 'General',
      location: location || { lat: 0, lng: 0 },
      status: 'available', // available, responding, at_scene, transporting, at_facility
      current_incident: null,
      created_at: new Date(),
    };

    global.responders.set(responderId, responder);

    const io = req.app.get('io');
    io.emit('responder_registered', responder);

    console.log(`👨‍🚒 Responder Registered: ${name} (${responderId})`);

    res.json(responder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update responder location
router.patch('/:id/location', (req, res) => {
  const responder = global.responders.get(req.params.id);

  if (!responder) {
    return res.status(404).json({ error: 'Responder not found' });
  }

  const { lat, lng } = req.body;
  responder.location = { lat, lng };
  responder.updated_at = new Date();

  global.responders.set(req.params.id, responder);

  const io = req.app.get('io');
  io.emit('responder_location_updated', responder);

  res.json(responder);
});

// Update responder status
router.patch('/:id/status', (req, res) => {
  const responder = global.responders.get(req.params.id);

  if (!responder) {
    return res.status(404).json({ error: 'Responder not found' });
  }

  const { status, current_incident } = req.body;

  if (status) responder.status = status;
  if (current_incident) responder.current_incident = current_incident;
  responder.updated_at = new Date();

  global.responders.set(req.params.id, responder);

  const io = req.app.get('io');
  io.emit('responder_status_updated', responder);

  res.json(responder);
});

// Assign responder to incident
router.post('/:id/assign-incident', (req, res) => {
  const responder = global.responders.get(req.params.id);

  if (!responder) {
    return res.status(404).json({ error: 'Responder not found' });
  }

  const { incident_id } = req.body;
  responder.current_incident = incident_id;
  responder.status = 'responding';

  global.responders.set(req.params.id, responder);

  const io = req.app.get('io');
  io.emit('responder_assigned', responder);
  io.emit('command_dashboard_update', {
    event: 'responder_assigned',
    incident_id,
    responder_id: req.params.id,
    responder_name: responder.name,
    timestamp: new Date(),
  });

  res.json(responder);
});

module.exports = router;
