import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { seedDatabase } from '../utils/seedData.js';

dotenv.config();

/**
 * Connect to MongoDB with graceful error handling and offline fallback.
 */
export const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;

  try {
    const uri = mongoURI || 'mongodb://127.0.0.1:27017/civictracker';
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`✅ [MongoDB] Connected Successfully: ${conn.connection.host}/${conn.connection.name}`);

    // Auto-seed initial roles & departments if database is empty
    await seedDatabase(false);

    return conn;
  } catch (err) {
    console.warn(`⚠️ [MongoDB] Local instance not running (${err.message}).`);
    console.log(`💡 [CivicTracker] Operating seamlessly with In-Memory DevStore for development & testing.`);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

mongoose.connection.on('connected', () => {
  console.log('📡 [MongoDB] State: CONNECTED');
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️ [MongoDB] State: DISCONNECTED');
});

// Avoid unhandled error event crash on event emitter
mongoose.connection.on('error', (err) => {
  console.warn('⚠️ [MongoDB] Event Notice:', err.message);
});

export default connectDB;
