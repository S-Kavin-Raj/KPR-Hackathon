const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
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
    const { name, email, phone, password, role, emergencyContacts, medicalInfo } = req.body;
    
    // Strict Database Mode
    if (!email && !phone) {
      return res.status(400).json({ error: 'Email or Phone is required' });
    }

    const query = email ? { email } : { phone };
    const existingUser = await User.findOne(query);
    if (existingUser) return res.status(400).json({ error: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ 
      name, 
      email, 
      phone, 
      password: hashedPassword, 
      role,
      emergencyContacts: emergencyContacts || [],
      medicalInfo: medicalInfo || {}
    });
    
    await user.save();
    
    res.status(201).json({ message: 'User registered', userId: user._id });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed', details: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, phone, password } = req.body;
    
    const query = email ? { email } : { phone };
    if (!query.email && !query.phone) {
       return res.status(400).json({ error: 'Email or phone required for login' });
    }

    const user = await User.findOne(query);

    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const { accessToken, refreshToken } = generateTokens({ id: user._id, role: user.role });

    res.json({ token: accessToken, refreshToken, role: user.role, name: user.name, id: user._id });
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

router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'No token' });
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    res.json(user);
  } catch(error) {
    res.status(401).json({ error: 'Unauthorized', details: error.message });
  }
});

module.exports = router;
