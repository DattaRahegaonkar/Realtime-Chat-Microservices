import mongoose from "mongoose";
import {
  DB_CONNECTED,
  DB_CONNECTION_FAILED,
} from "../../../shared/constants/events.js";

/**
 * Connect to MongoDB. Exits the process if the connection fails.
 *
 * @param {string} uri - MongoDB connection string.
 * @param {import('winston').Logger} logger
 */
export async function connectDB(uri, logger) {
  if (!uri) {
    logger.error("MongoDB URI is not set", {
      event: DB_CONNECTION_FAILED,
      reason: "missing_uri",
    });
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    logger.info("MongoDB connected", {
      event: DB_CONNECTED,
      host: conn.connection.host,
      database: conn.connection.name,
    });
  } catch (error) {
    logger.error("MongoDB connection failed", {
      event: DB_CONNECTION_FAILED,
      error: error.message,
    });
    process.exit(1);
  }
}
