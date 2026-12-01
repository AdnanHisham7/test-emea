const mongoose = require('mongoose');

/**
 * Connects the Express server to MongoDB using Mongoose.
 * Throws or exits if connection fails so issues are caught immediately.
 */
async function connectDB(mongoUri) {
  const uri = mongoUri || process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  await mongoose.connect(uri);
  return mongoose.connection;
}

module.exports = connectDB;
