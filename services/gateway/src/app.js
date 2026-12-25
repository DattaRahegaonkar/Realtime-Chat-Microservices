import express from "express";
import cors from "cors";
import { config } from "./config/env.js";
import { rateLimiter } from "./middleware/rateLimit.js";
import {
  authProxy,
  mediaProxy,
  chatProxy,
  sidebarUsersProxy,
  socketProxy,
} from "./routes/proxy.js";
import { registry } from "../../../packages/observability/src/metrics/registry.js";
import { httpMetricsMiddleware } from "../../../packages/observability/src/metrics/httpMetrics.js";
import { registerStatelessHealthRoute } from "../../../packages/observability/src/helpers/health.js";
import logger from "./config/logger.js";

const app = express();

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use(cors({ origin: config.corsOrigins, credentials: true }));

// ── Rate limiting ─────────────────────────────────────────────────────────────
app.use(rateLimiter);

// ── Observability ─────────────────────────────────────────────────────────────
app.use(httpMetricsMiddleware);

// ── Explicit prefix guards → proxy handoff ────────────────────────────────────
// Each guard runs at the Express root, so req.url still carries the full path
// when the proxy forwards it downstream.

app.use((req, res, next) => {
  if (req.url.startsWith("/api/auth")) return authProxy(req, res, next);
  next();
});

app.use((req, res, next) => {
  if (req.url.startsWith("/api/media")) return mediaProxy(req, res, next);
  next();
});

app.use((req, res, next) => {
  if (req.url.startsWith("/api/messages/users"))
    return sidebarUsersProxy(req, res, next);
  next();
});

app.use((req, res, next) => {
  if (req.url.startsWith("/api/messages")) return chatProxy(req, res, next);
  next();
});

app.use((req, res, next) => {
  if (req.url.startsWith("/socket.io")) return socketProxy(req, res, next);
  next();
});

// ── Health ────────────────────────────────────────────────────────────────────
registerStatelessHealthRoute(app, "gateway");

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
