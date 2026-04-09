const mongoose = require('mongoose');

const mockDB = {
  users: [],
  incidents: [],
  responders: []
};
global.mockDB = mockDB;

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.log('No MONGO_URI provided. Running with In-Memory Mock DB.');
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB Connected');
  } catch (error) {
    console.warn('MongoDB connection failed. Switching to In-Memory Mock DB.', error.message);
  }
};

module.exports = connectDB;
