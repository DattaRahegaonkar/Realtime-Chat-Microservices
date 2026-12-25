import Redis from "ioredis";
import { config } from "../config/env.js";
import logger from "../config/logger.js";

// Publisher connection — used by the message publisher
export const redisPublisher = new Redis(config.redisUrl, {
  lazyConnect: true,
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => Math.min(times * 500, 5000),
});

redisPublisher.on("error", (err) => {
  logger.error("Redis publisher error", { event: "redis_error", error: err.message });
});

redisPublisher.on("connect", () => {
  logger.info("Redis publisher connected", { event: "redis_connected", url: config.redisUrl });
});

export async function connectRedis() {
  await redisPublisher.connect().catch((err) => {
    logger.error("Redis publisher connect failed", { event: "redis_error", error: err.message });
    throw err;
  });
}
