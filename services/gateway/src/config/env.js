import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT) || 8080,
  nodeEnv: process.env.NODE_ENV || "development",
  services: {
    auth:     process.env.AUTH_SERVICE_URL     || "http://localhost:5001",
    chat:     process.env.CHAT_SERVICE_URL     || "http://localhost:5002",
    media:    process.env.MEDIA_SERVICE_URL    || "http://localhost:5003",
    realtime: process.env.REALTIME_GATEWAY_URL || "http://localhost:5004",
    // Monolith handles chat+realtime during Phases 1–3
    monolith: process.env.MONOLITH_URL         || "http://localhost:5010",
  },
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:5173").split(",").map((o) => o.trim()),
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
    max:      parseInt(process.env.RATE_LIMIT_MAX)       || 100,
  },
};
