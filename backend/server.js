const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const http = require('http');
const { Server } = require('socket.io');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const connectDB = require('./db');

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

// Global state for live metrics
global.activeSockets = new Set();
global.activeResponders = new Set();

connectDB();

app.use('/api/auth', require('./routes/authRoute'));
app.use('/api/incidents', require('./routes/incidentRoute'));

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
    // data = { incidentId, senderId, senderRole, text }
    const { incidentId, ...msg } = data;
    msg.timestamp = new Date();
    
    // Fallback handling in memory
    if (global.mockDB) {
      const inc = global.mockDB.incidents.find(i => i.id === incidentId);
      if (inc) {
        if (!inc.messages) inc.messages = [];
        inc.messages.push(msg);
        io.to(incidentId).emit('new_message', { incidentId, message: msg });
      }
    }
  });

  socket.on('disconnect', () => {
    global.activeSockets.delete(socket.id);
    io.emit('system_status', { users: global.activeSockets.size });
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
