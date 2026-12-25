import { redis } from "./redis.js";
import logger from "../config/logger.js";
import { realtimePresenceGauge } from "../config/metrics.js";
import { REALTIME_PRESENCE_UPDATED } from "../../../../packages/shared/constants/events.js";

// Redis key holding the set of online userIds.
// Single-replica deployments also keep an in-memory socket map; the Redis set
// is the authoritative presence store for cross-service and scale-out reads.
const ONLINE_KEY = "presence:online";

export async function markOnline(userId) {
  await redis.sadd(ONLINE_KEY, userId);
  await publishPresence();
}

export async function markOffline(userId) {
  await redis.srem(ONLINE_KEY, userId);
  await publishPresence();
}

export async function getOnlineUsers() {
  return redis.smembers(ONLINE_KEY);
}

async function publishPresence() {
  const online = await getOnlineUsers();
  realtimePresenceGauge.set(online.length);

  logger.info("Presence updated", {
    event: REALTIME_PRESENCE_UPDATED,
    online_count: online.length,
  });

  return online;
}
