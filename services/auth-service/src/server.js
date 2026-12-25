import { config } from "./config/env.js";
import logger from "./config/logger.js";
import { connectDB } from "../../../packages/observability/src/helpers/database.js";
import { SERVER_STARTED } from "../../../packages/shared/constants/events.js";
import app from "./app.js";
import http from "http";

const server = http.createServer(app);

server.listen(config.port, async () => {
  logger.info("Auth service started", {
    event: SERVER_STARTED,
    port: config.port,
    env: config.nodeEnv,
  });

  await connectDB(config.mongodbUri, logger);
});

// ── Graceful shutdown ─────────────────────────────────────────────────────────
const shutdown = (signal) => {
  logger.info(`${signal} received — shutting down auth-service`);
  server.close(() => {
    logger.info("Auth service stopped");
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT",  () => shutdown("SIGINT"));
