const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret123';
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || 'supersecretrefresh123';

const generateTokens = (userPayload) => {
  const accessToken = jwt.sign(userPayload, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign(userPayload, REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    
    if (!process.env.MONGO_URI || mongoose.connection.readyState !== 1) {
      if (global.mockDB.users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'User already exists' });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = { id: Date.now().toString(), name, email, password: hashedPassword, role: role || 'victim', phone };
      global.mockDB.users.push(newUser);
      return res.status(201).json({ message: 'User registered (Mock Mode)', userId: newUser.id });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword, role, phone });
    await user.save();
    
    res.status(201).json({ message: 'User registered', userId: user._id });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed', details: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    let user;
    if (!process.env.MONGO_URI || mongoose.connection.readyState !== 1) {
      user = global.mockDB.users.find(u => u.email === email);
    } else {
      user = await User.findOne({ email });
    }

    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const { accessToken, refreshToken } = generateTokens({ id: user.id || user._id, role: user.role });

    res.json({ token: accessToken, refreshToken, role: user.role, name: user.name });
  } catch (error) {
    res.status(500).json({ error: 'Login failed', details: error.message });
  }
});

router.post('/refresh', (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(401).json({ error: 'Refresh token required' });

  try {
    const decoded = jwt.verify(token, REFRESH_SECRET);
    const newTokens = generateTokens({ id: decoded.id, role: decoded.role });
    res.json({ token: newTokens.accessToken, refreshToken: newTokens.refreshToken });
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired refresh token' });
  }
});

module.exports = router;
