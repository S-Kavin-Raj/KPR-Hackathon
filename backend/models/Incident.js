const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  incidentId: { type: String, required: true, unique: true, default: () => Date.now().toString() },
  victimId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  severity: { type: String, enum: ['P1', 'P2', 'P3'], default: 'P2' },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  status: { type: String, enum: ['pending', 'dispatched', 'on_scene', 'resolved', 'closed', 'false_positive'], default: 'pending' },
  responders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Responder' }],
  timeline: [{ 
    status: { type: String, enum: ['detected', 'confirmed', 'dispatched', 'en_route', 'on_scene', 'resolved'] },
    timestamp: { type: Date, default: Date.now }
  }],
  vitals: {
    hr: { type: Number },
    spo2: { type: Number }
  },
  fingerprint: { type: String, required: true, index: true }, // SHA-256 for dedup
  reportedBy: { type: String, enum: ['auto', 'manual'], default: 'auto' },
  messages: [{
    senderId: { type: String },
    senderRole: { type: String },
    text: { type: String },
    timestamp: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

incidentSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Incident', incidentSchema);
