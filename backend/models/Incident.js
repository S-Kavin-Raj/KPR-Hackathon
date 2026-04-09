const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  incidentId: {
    type: String,
    unique: true,
    default: () => `INC-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
  },
  victimId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (value) => Array.isArray(value) && value.length === 2,
        message: 'Location coordinates must be [lng, lat]'
      }
    }
  },
  status: { type: String, enum: ['pending', 'dispatched', 'resolved'], default: 'pending' },
  severity: { type: String, enum: ['P1', 'P2', 'P3'], default: 'P2' },
  fingerprint: { type: String, required: true }, // SHA-256 for dedup
  responders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Responder' }],
  timeline: [{
    event: { type: String, required: true },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    note: { type: String, trim: true },
    timestamp: { type: Date, default: Date.now }
  }],
  vitals: {
    hr: { type: Number, min: 0 },
    spo2: { type: Number, min: 0, max: 100 }
  },
  messages: [{
    senderId: { type: String },
    senderRole: { type: String },
    text: { type: String },
    timestamp: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

incidentSchema.index({ location: '2dsphere' });
incidentSchema.index({ fingerprint: 1 });

incidentSchema.set('toJSON', {
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Incident', incidentSchema);
