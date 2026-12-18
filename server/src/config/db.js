import mongoose from "mongoose";

/**
 * Connect to MongoDB using the configured MONGO_URI environment variable.
 * Fails fast during startup if the connection string is missing or unreachable.
 */
export async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error("MONGO_URI is not set. Check server/.env");
  }

  mongoose.set("strictQuery", true);
  const conn = await mongoose.connect(uri);
  return conn;
}
