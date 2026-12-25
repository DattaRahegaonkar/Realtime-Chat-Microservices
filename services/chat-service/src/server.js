import { config } from "./config/env.js";
import logger from "./config/logger.js";
import { connectDB } from "../../../packages/observability/src/helpers/database.js";
import { connectRedis } from "./services/redis.js";
import { SERVER_STARTED, DB_CONNECTED, DB_CONNECTION_FAILED } from "../../../packages/shared/constants/events.js";
import app from "./app.js";
import http from "http";

const server = http.createServer(app);

server.listen(config.port, async () => {
  logger.info("Chat service started", {
    event: SERVER_STARTED,
    port: config.port,
    env: config.nodeEnv,
  });

  await connectDB(config.mongodbUri, logger);

  try {
    await connectRedis();
    logger.info("Redis connected", { event: "redis_connected" });
  } catch {
    logger.error("Redis unavailable — message publishing will fail until it is reachable", {
      event: "redis_error",
    });
  }
});

const shutdown = (signal) => {
  logger.info(`${signal} received — shutting down chat-service`);
  server.close(() => {
    logger.info("Chat service stopped");
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT",  () => shutdown("SIGINT"));
