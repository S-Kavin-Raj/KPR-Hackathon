const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const axios = require('axios');

// Load .env from backend directory
dotenv.config({ path: path.join(__dirname, '.env') });

const requiredEnvVars = ['JWT_SECRET', 'REFRESH_TOKEN_SECRET'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

// In-memory storage (replacing MongoDB)
const incidents = new Map();
const responders = new Map();
const users = new Map();
let incidentCounter = 1000;

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(helmet());
app.use(cors());
app.use(express.json());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api', limiter);
app.set('io', io);

// Global state for live metrics
global.activeSockets = new Set();
global.incidents = incidents;
global.responders = responders;
global.users = users;

// Routes
app.use('/api/auth', require('./routes/authRoute'));
app.use('/api/incidents', require('./routes/incidentRoute'));
app.use('/api/responders', require('./routes/responderRoute'));
app.use('/api/hospital', require('./routes/hospitalRoute'));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Server error', details: err.message });
});

io.on('connection', (socket) => {
  global.activeSockets.add(socket.id);
  io.emit('system_status', { users: global.activeSockets.size });

  socket.on('join_incident', (incidentId) => {
    socket.join(incidentId);
  });

  socket.on('send_message', (data) => {
    const { incidentId, ...msg } = data;
    msg.timestamp = new Date();

    if (!incidents.has(incidentId)) {
      socket.emit('error_message', { error: 'Incident not found' });
      return;
    }

    const incident = incidents.get(incidentId);
    if (!incident.messages) incident.messages = [];
    incident.messages.push(msg);

    io.to(incidentId).emit('new_message', { incidentId, message: msg });
  });

  socket.on('disconnect', () => {
    global.activeSockets.delete(socket.id);
    io.emit('system_status', { users: global.activeSockets.size });
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    server.listen(PORT, () => {
      console.log(`🚀 ResqAI Server running on port ${PORT}`);
      console.log(`📡 ML Service: http://127.0.0.1:8000`);
      console.log(`🎯 API: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Server startup error:', error.message);
    process.exit(1);
  }
};

startServer();
