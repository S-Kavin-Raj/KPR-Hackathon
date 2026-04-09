const mongoose = require('mongoose');

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured. Refusing to start without database connection.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB Connected');
};

module.exports = connectDB;
