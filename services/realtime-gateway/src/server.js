import http from "http";
import { config } from "./config/env.js";
import logger from "./config/logger.js";
import { SERVER_STARTED } from "../../../packages/shared/constants/events.js";
import app from "./app.js";
import { attachRealtime, getIo } from "./socket/realtime.js";
import { connectRedis } from "./services/redis.js";
import { subscribeMessageChannel } from "./subscribers/message.subscriber.js";
import { attachRedisAdapter } from "./adapters/redisAdapter.js";

const server = http.createServer(app);

// Socket.io with JWT-cookie handshake auth
const io = attachRealtime(server);

server.listen(config.port, async () => {
  logger.info("Realtime gateway started", {
    event: SERVER_STARTED,
    port: config.port,
    env: config.nodeEnv,
  });

  try {
    await connectRedis();
    await subscribeMessageChannel();
    await attachRedisAdapter(io);
  } catch (error) {
    logger.error("Redis-dependent realtime features unavailable — retrying via backoff", {
      event: "redis_error",
      error: error.message,
    });
  }
});

const shutdown = (signal) => {
  logger.info(`${signal} received — shutting down realtime-gateway`);
  try {
    getIo()?.close();
  } finally {
    server.close(() => {
      logger.info("Realtime gateway stopped");
      process.exit(0);
    });
  }
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT",  () => shutdown("SIGINT"));
