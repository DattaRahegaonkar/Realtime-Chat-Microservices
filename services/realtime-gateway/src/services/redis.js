import Redis from "ioredis";
import { config } from "../config/env.js";
import logger from "../config/logger.js";

const opts = {
  lazyConnect: true,
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => Math.min(times * 500, 5000),
};

// General-purpose client — presence reads/writes, adapter base connection
export const redis = new Redis(config.redisUrl, opts);

// Dedicated subscriber connection — message.created channel
export const redisSubscriber = new Redis(config.redisUrl, opts);

for (const [name, client] of [["redis", redis], ["redis-subscriber", redisSubscriber]]) {
  client.on("error", (err) => {
    logger.error("Redis error", { event: "redis_error", client: name, error: err.message });
  });
}

export async function connectRedis() {
  await redis.connect();
  await redisSubscriber.connect();
  logger.info("Redis connected", { event: "redis_connected", url: config.redisUrl });
}
