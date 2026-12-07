import mongoose from "mongoose";

/**
 * Connects to MongoDB when MONGO_URI is provided.
 * During early Phase 2/3 UI setup, skips cleanly if MONGO_URI is not set yet.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.log("MONGO_URI not set yet — skipping database connection for now.");
    return false;
  }

  try {
    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
}
