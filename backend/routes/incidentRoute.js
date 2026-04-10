const express = require('express');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const Incident = require('../models/Incident');

const router = express.Router();

router.post('/report', authMiddleware, async (req, res) => {
  try {
    const { location, severity, fingerprint, reportedBy, vitals } = req.body;
    const io = req.app.get('io');
    const initialTimelineItem = { status: 'detected', timestamp: new Date() };

    // Check recent duplicate
    const recentDuplicate = await Incident.findOne({ fingerprint, status: { $in: ['pending', 'dispatched', 'on_scene'] } });
    if (recentDuplicate) {
      return res.status(200).json({ message: 'Incident deduplicated', incident: recentDuplicate });
    }

    const incident = new Incident({
      victimId: req.user.id,
      location: {
         type: 'Point',
         coordinates: [location.lng, location.lat] // GeoJSON format: [long, lat]
      },
      severity: severity || 'P2',
      fingerprint,
      reportedBy: reportedBy || 'auto',
      vitals: vitals || {},
      timeline: [initialTimelineItem],
      messages: [],
      responders: []
    });
    
    await incident.save();
    
    io.emit('new_incident', incident);
    res.status(201).json({ message: 'Incident reported', incident });
  } catch (error) {
    res.status(500).json({ error: 'Reporting failed', details: error.message });
  }
});

router.put('/:id/status', authMiddleware, roleMiddleware(['responder', 'admin']), async (req, res) => {
  try {
    const { status, timelineStatus, responderId } = req.body;
    const io = req.app.get('io');

    const updateQuery = {};
    if (status) updateQuery.status = status;
    
    const updateOps = { $set: updateQuery };
    
    if (timelineStatus) {
       updateOps.$push = updateOps.$push || {};
       updateOps.$push.timeline = { status: timelineStatus, timestamp: new Date() };
    }
    
    if (responderId) {
       updateOps.$addToSet = updateOps.$addToSet || {};
       updateOps.$addToSet.responders = responderId;
    }

    const incident = await Incident.findOneAndUpdate(
       { incidentId: req.params.id }, 
       updateOps, 
       { new: true }
    ).populate('responders', 'name status');

    if (!incident) return res.status(404).json({ error: 'Incident not found by incidentId' });

    io.to(req.params.id).emit('incident_updated', incident);
    io.emit('incident_updated_global', incident);
    
    res.json({ message: 'Status updated', incident });
  } catch (error) {
    res.status(500).json({ error: 'Update failed', details: error.message });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    // Return all Mongoose incidents sorted by newest
    const incidents = await Incident.find().populate('victimId', 'username email role').sort({ createdAt: -1 });
    res.json({ incidents });
  } catch (error) {
    res.status(500).json({ error: 'Fetch failed', details: error.message });
  }
});

module.exports = router;
