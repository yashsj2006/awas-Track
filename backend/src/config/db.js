import mongoose from 'mongoose';

let dbConnected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/awastrack';
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    dbConnected = true;
    console.log(`[AwasTrack DB] Connected to MongoDB at ${uri}`);
    return true;
  } catch (err) {
    dbConnected = false;
    console.warn(
      `[AwasTrack DB] MongoDB unavailable (${err.message}). Running in resilient in-memory demonstration mode.`
    );
    return false;
  }
}

export function isDBConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}
