const mongoose = require('mongoose');

const responderSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ['available', 'dispatched', 'on-scene', 'returning'],
    default: 'available'
  },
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
  vehicleType: { type: String, trim: true, default: 'ambulance' }
}, { timestamps: true });

responderSchema.index({ location: '2dsphere' });

responderSchema.set('toJSON', {
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Responder', responderSchema);
