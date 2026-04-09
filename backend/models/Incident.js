const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  victimId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  status: { type: String, enum: ['active', 'resolved', 'closed', 'false_positive'], default: 'active' },
  severity: { type: String, enum: ['P1', 'P2', 'P3'], default: 'P2' },
  fingerprint: { type: String, required: true }, // SHA-256 for dedup
  reportedBy: { type: String, enum: ['auto', 'manual'], default: 'auto' },
  
  // New features
  responders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  timeline: [{ 
    status: { type: String, enum: ['detected', 'confirmed', 'dispatched', 'en_route', 'on_scene', 'resolved'] },
    timestamp: { type: Date, default: Date.now }
  }],
  messages: [{
    senderId: { type: String },
    senderRole: { type: String },
    text: { type: String },
    timestamp: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Incident', incidentSchema);
