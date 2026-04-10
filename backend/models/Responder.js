const mongoose = require('mongoose');

const responderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['available', 'dispatched', 'on-scene', 'returning', 'offline'], 
    default: 'offline' 
  },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  vehicleType: { type: String, default: 'Ambulance' },
  activeIncidentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident', default: null }
}, { timestamps: true });

responderSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Responder', responderSchema);
