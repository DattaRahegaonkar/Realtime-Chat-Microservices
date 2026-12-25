import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { registry } from "../../../packages/observability/src/metrics/registry.js";
import { httpMetricsMiddleware } from "../../../packages/observability/src/metrics/httpMetrics.js";
import { registerHealthRoute } from "../../../packages/observability/src/helpers/health.js";
import logger from "./config/logger.js";
import authRoutes from "./routes/auth.routes.js";
import { config } from "./config/env.js";

const app = express();

// ── Core middleware ───────────────────────────────────────────────────────────
app.use(express.json({ limit: "10mb" })); // base64 profile pics until Phase 2
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CORS_ORIGINS
      ? process.env.CORS_ORIGINS.split(",").map((o) => o.trim())
      : ["http://localhost:5173", "http://localhost:8080"],
    credentials: true,
  })
);

// ── Observability ─────────────────────────────────────────────────────────────
app.use(httpMetricsMiddleware);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);

// ── Health ────────────────────────────────────────────────────────────────────
registerHealthRoute(app, "auth-service");

// ── Metrics ───────────────────────────────────────────────────────────────────
app.get("/metrics", async (_req, res) => {
  try {
    const payload = await registry.metrics();
    res.set("Content-Type", registry.contentType);
    res.end(payload);
  } catch (error) {
    logger.error("Failed to generate metrics", { error: error.message });
    res.status(500).json({ message: "Failed to generate metrics" });
  }
});

export default app;
