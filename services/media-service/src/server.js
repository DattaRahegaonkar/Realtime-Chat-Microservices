import { config } from "./config/env.js";
import logger from "./config/logger.js";
import { SERVER_STARTED } from "../../../packages/shared/constants/events.js";
import app from "./app.js";
import http from "http";

const server = http.createServer(app);

server.listen(config.port, () => {
  logger.info("Media service started", {
    event: SERVER_STARTED,
    port: config.port,
    env: config.nodeEnv,
  });
});

const shutdown = (signal) => {
  logger.info(`${signal} received — shutting down media-service`);
  server.close(() => {
    logger.info("Media service stopped");
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT",  () => shutdown("SIGINT"));
