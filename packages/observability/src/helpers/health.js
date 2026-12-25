import mongoose from "mongoose";

/**
 * Register a /health route on an Express app.
 * Returns 200 with service name, status, timestamp, and DB connection state.
 *
 * @param {import('express').Application} app
 * @param {string} serviceName
 */
export function registerHealthRoute(app, serviceName) {
  app.get("/health", (_req, res) => {
    const dbState = mongoose.connection.readyState;
    const dbStatus = dbState === 1 ? "connected" : "disconnected";

    res.status(200).json({
      status: "healthy",
      service: serviceName,
      timestamp: new Date().toISOString(),
      database: dbStatus,
      environment: process.env.NODE_ENV || "development",
    });
  });
}

/**
 * Register a /health route for stateless services (no DB).
 *
 * @param {import('express').Application} app
 * @param {string} serviceName
 */
export function registerStatelessHealthRoute(app, serviceName) {
  app.get("/health", (_req, res) => {
    res.status(200).json({
      status: "healthy",
      service: serviceName,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "development",
    });
  });
}
