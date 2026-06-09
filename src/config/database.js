const mongoose = require('mongoose');
const config = require('./index');

/**
 * Connect to MongoDB with retry logic.
 * Exits the process on failure after 5 retries.
 */
const connectDB = async () => {
  const MAX_RETRIES = 5;
  let retries = 0;

  while (retries < MAX_RETRIES) {
    try {
      const conn = await mongoose.connect(config.mongoUri);
      console.log(`✅ MongoDB connected: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      retries += 1;
      console.error(`❌ MongoDB connection attempt ${retries}/${MAX_RETRIES} failed:`, err.message);
      if (retries >= MAX_RETRIES) {
        console.error('💀 Max retries reached. Exiting.');
        process.exit(1);
      }
      // Exponential backoff: 1s, 2s, 4s, 8s, 16s
      await new Promise((resolve) => setTimeout(resolve, 1000 * Math.pow(2, retries - 1)));
    }
  }
};

module.exports = connectDB;
