const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const http = require('http');
const { Server } = require('socket.io');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const connectDB = require('./db');
const Incident = require('./models/Incident');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(helmet());
app.use(cors());
app.use(express.json());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api', limiter);
app.set('io', io);

global.activeSockets = new Set();

const mongoose = require('mongoose');

app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database connection lost. Service unavailable.' });
  }
  next();
});

const authRoute = require('./routes/authRoute');
const incidentRoute = require('./routes/incidentRoute');
const responderRoute = require('./routes/responderRoute');

console.log("authRoute:", authRoute);
console.log("incidentRoute:", incidentRoute);
console.log("responderRoute:", responderRoute);

app.use('/api/auth', authRoute);
app.use('/api/incidents', incidentRoute);
app.use('/api/responders', responderRoute);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Server error', details: err.message });
});

const jwt = require('jsonwebtoken');

io.use((socket, next) => {
  const token = socket.handshake.auth.token || socket.handshake.headers['authorization'];
  if (!token) {
    return next(new Error('Authentication error: Token required'));
  }
  
  const tokenString = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
  
  jwt.verify(tokenString, process.env.JWT_SECRET || 'supersecret123', (err, decoded) => {
    if (err) return next(new Error('Authentication error: Invalid Token'));
    socket.user = decoded;
    next();
  });
});

io.on('connection', (socket) => {
  global.activeSockets.add(socket.id);
  io.emit('system_status', { users: global.activeSockets.size });

  socket.on('join_incident', (incidentId) => {
    socket.join(incidentId);
  });

  socket.on('send_message', async (data) => {
    try {
      const { incidentId, ...msg } = data;
      msg.timestamp = new Date();
      
      const incident = await Incident.findOneAndUpdate(
        { incidentId: incidentId },
        { $push: { messages: msg } },
        { new: true }
      );
      
      if (incident) {
        io.to(incidentId).emit('new_message', { incidentId, message: msg });
      }
    } catch (err) {
      console.error('Chat error:', err);
    }
  });

  socket.on('disconnect', () => {
    global.activeSockets.delete(socket.id);
    io.emit('system_status', { users: global.activeSockets.size });
  });
});

const PORT = process.env.PORT || 5000;

// Start Server ONLY after DB connects successfully
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
