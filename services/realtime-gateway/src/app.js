import express from "express";
import { registry } from "../../../packages/observability/src/metrics/registry.js";
import { httpMetricsMiddleware } from "../../../packages/observability/src/metrics/httpMetrics.js";
import { registerStatelessHealthRoute } from "../../../packages/observability/src/helpers/health.js";
import logger from "./config/logger.js";

const app = express();

// ── Observability ─────────────────────────────────────────────────────────────
app.use(httpMetricsMiddleware);

// ── Health ────────────────────────────────────────────────────────────────────
registerStatelessHealthRoute(app, "realtime-gateway");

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
