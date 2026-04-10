const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, sparse: true },
  phone: { type: String, unique: true, sparse: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['victim', 'responder', 'admin'], default: 'victim' },
  emergencyContacts: [{
    name: String,
    phone: String,
    relation: String
  }],
  medicalInfo: {
    bloodGroup: String,
    allergies: [String],
    conditions: [String]
  },
  themePref: { type: String, default: 'dark' },
  notificationsEnabled: { type: Boolean, default: true }
}, { timestamps: true });

// Ensure at least email or phone is provided
userSchema.pre('validate', function(next) {
  if (!this.email && !this.phone) {
    next(new Error('Either email or phone must be provided'));
  } else {
    next();
  }
});

module.exports = mongoose.model('User', userSchema);
