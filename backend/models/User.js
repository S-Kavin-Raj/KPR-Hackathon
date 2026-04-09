const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['victim', 'responder', 'admin'], default: 'victim' },
  phone: { type: String },
  bloodType: { type: String },
  emergencyContact: { type: String },
  allergies: { type: String },
  themePref: { type: String, default: 'dark' },
  notificationsEnabled: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
