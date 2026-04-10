const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret123';

// Helper for password validation
const isValidPassword = (password) => {
  // min 8 chars, 1 uppercase, 1 number, 1 special character
  const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^.])[A-Za-z\d@$!%*?&#^.]{8,}$/;
  return regex.test(password);
};

// 1. USER REGISTRATION
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || username.length < 3) {
      return res.status(400).json({ error: 'Username is required and must be at least 3 characters long' });
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({ error: 'Valid email is required' });
    }

    if (!password || !isValidPassword(password)) {
      return res.status(400).json({ error: 'Password must be at least 8 characters, include 1 uppercase, 1 number, and 1 special character' });
    }

    // Ensure uniqueness
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      if (existingUser.username === username) {
        return res.status(400).json({ error: 'Username already exists' });
      }
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const userRole = (role === 'hospital' || role === 'user') ? role : 'user';

    const user = new User({ 
      username, 
      email, 
      password: hashedPassword, 
      role: userRole
    });
    
    await user.save();
    
    res.status(201).json({ message: 'User registered successfully', userId: user._id });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: 'Validation failed', details: error.message });
    }
    res.status(500).json({ error: 'Registration failed', details: error.message });
  }
});

// 2. USER LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
       return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email });

    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    // Generate JWT token (30 minutes expiry)
    const token = jwt.sign(
      { id: user._id, role: user.role }, 
      JWT_SECRET, 
      { expiresIn: '30m' }
    );

    res.json({ 
      message: 'Login successful', 
      token, 
      role: user.role, 
      username: user.username, 
      id: user._id 
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed', details: error.message });
  }
});

// 5. PROTECTED ROUTES (Bonus implementation example)
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    res.json(user);
  } catch(error) {
    res.status(500).json({ error: 'Failed to fetch user', details: error.message });
  }
});

module.exports = router;
