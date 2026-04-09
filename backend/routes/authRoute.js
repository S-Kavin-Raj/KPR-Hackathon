const express = require('express');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Mock user data (in-memory)
const userSessions = new Map();

// Login endpoint
router.post('/login', (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Mock user (in production, verify against database)
    const user = {
      id: `USER-${Date.now()}`,
      email,
      role: role || 'victim', // victim, responder, admin, hospital
      created_at: new Date(),
    };

    // Generate tokens
    const token = jwt.sign({id: user.id, email, role: user.role}, process.env.JWT_SECRET, {
      expiresIn: '24h',
    });

    const refreshToken = jwt.sign({id: user.id}, process.env.REFRESH_TOKEN_SECRET, {
      expiresIn: '7d',
    });

    userSessions.set(user.id, user);
    global.users.set(user.id, user);

    console.log(`👤 User Login: ${email} (${user.role})`);

    res.json({
      user,
      token,
      refreshToken,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Register endpoint
router.post('/register', (req, res) => {
  try {
    const { email, password, name, phone, role } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const user = {
      id: `USER-${Date.now()}`,
      email,
      name,
      phone,
      role: role || 'victim',
      created_at: new Date(),
    };

    global.users.set(user.id, user);
    userSessions.set(user.id, user);

    const token = jwt.sign({id: user.id, email, role: user.role}, process.env.JWT_SECRET, {
      expiresIn: '24h',
    });

    const refreshToken = jwt.sign({id: user.id}, process.env.REFRESH_TOKEN_SECRET, {
      expiresIn: '7d',
    });

    console.log(`✅ User Registered: ${email} (${user.role})`);

    res.json({
      user,
      token,
      refreshToken,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify token
router.post('/verify', (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Token required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = global.users.get(decoded.id);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    res.json({ valid: true, user });
  } catch (error) {
    res.status(401).json({ valid: false, error: error.message });
  }
});

// Refresh token
router.post('/refresh', (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token required' });
    }

    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = global.users.get(decoded.id);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    const newToken = jwt.sign(
      {id: user.id, email: user.email, role: user.role},
      process.env.JWT_SECRET,
      {expiresIn: '24h'}
    );

    res.json({ token: newToken });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

// Logout
router.post('/logout', (req, res) => {
  const { user_id } = req.body;
  if (user_id) {
    userSessions.delete(user_id);
  }
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;
