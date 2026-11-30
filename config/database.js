const mongoose = require('mongoose');

async function connectDB() {
  // Local test mode lets the project run without a MongoDB account.
  if (process.env.USE_LOCAL_DATA === 'true') {
    console.log('Using local JSON data for testing.');
    return;
  }

  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing. Set it in .env or enable USE_LOCAL_DATA=true.');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
