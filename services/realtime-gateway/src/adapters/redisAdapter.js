import { redis } from "../services/redis.js";
import logger from "../config/logger.js";

/**
 * Wire the Socket.io Redis adapter for multi-replica scale-out.
 *
 * One replica works fine without the adapter — presence lives in Redis and each
 * replica's subscriber fans messages to its own sockets. The adapter becomes
 * necessary when running two or more realtime-gateway replicas behind a load
 * balancer, so rooms/emit broadcast across all replicas.
 *
 * Requires the @socket.io/redis-adapter package; wired lazily so a missing
 * dependency or unreachable Redis never blocks single-replica startup.
 */
export async function attachRedisAdapter(io) {
  try {
    const { createAdapter } = await import("@socket.io/redis-adapter");

    const pubClient = redis.duplicate();
    const subClient = redis.duplicate();

    await pubClient.connect();
    await subClient.connect();

    io.adapter(createAdapter(pubClient, subClient));

    logger.info("Redis socket adapter attached", { event: "redis_adapter_attached" });
  } catch (error) {
    logger.warn("Redis socket adapter not attached — running single-replica mode", {
      event: "redis_adapter_skipped",
      error: error.message,
    });
  }
}
