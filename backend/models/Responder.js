const mongoose = require('mongoose');

const responderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  currentStatus: { 
    type: String, 
    enum: ['available', 'dispatched', 'on-scene', 'returning', 'offline'], 
    default: 'offline' 
  },
  currentLocation: {
    lat: { type: Number },
    lng: { type: Number }
  },
  activeIncidentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident', default: null },
}, { timestamps: true });

module.exports = mongoose.model('Responder', responderSchema);
