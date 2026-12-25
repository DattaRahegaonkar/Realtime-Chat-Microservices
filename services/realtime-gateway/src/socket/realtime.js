import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { parse as parseCookies } from "cookie";
import { config } from "../config/env.js";
import logger from "../config/logger.js";
import {
  realtimeSocketConnected,
  realtimeSocketRejected,
  realtimeSocketDisconnected,
  realtimePresenceGauge,
} from "../config/metrics.js";
import { markOnline, markOffline, getOnlineUsers } from "../services/presence.js";
import {
  REALTIME_SOCKET_CONNECTED,
  REALTIME_SOCKET_REJECTED,
  REALTIME_SOCKET_DISCONNECTED,
} from "../../../../packages/shared/constants/events.js";
import {
  REASON_NO_TOKEN,
  REASON_INVALID_TOKEN,
  REASON_EXPIRED_TOKEN,
} from "../../../../packages/shared/constants/errors.js";

// userId → socketId mapping for this replica
const userSocketMap = {};

export function getReceiverSocketId(userId) {
  return userSocketMap[userId];
}

let io = null;

export function getIo() {
  return io;
}

/**
 * Attach Socket.io to an HTTP server with JWT-cookie handshake authentication.
 *
 * @param {import('http').Server} server
 * @returns {import('socket.io').Server}
 */
export function attachRealtime(server) {
  io = new Server(server, {
    cors: { origin: config.corsOrigins, credentials: true },
  });

  // ── Handshake authentication — the JWT cookie is the only trusted identity ──
  io.use((socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie || "";
      const token = parseCookies(cookieHeader).jwt;

      if (!token) {
        realtimeSocketRejected.inc({ reason: REASON_NO_TOKEN });
        logger.warn("Socket handshake rejected — no token", {
          event: REALTIME_SOCKET_REJECTED,
          reason: REASON_NO_TOKEN,
        });
        return next(new Error("Unauthorized - No token provided"));
      }

      let decoded;
      try {
        decoded = jwt.verify(token, config.jwtSecret);
      } catch (err) {
        const isExpired = err.name === "TokenExpiredError";
        const reason = isExpired ? REASON_EXPIRED_TOKEN : REASON_INVALID_TOKEN;
        realtimeSocketRejected.inc({ reason });
        logger.warn("Socket handshake rejected — invalid token", {
          event: REALTIME_SOCKET_REJECTED,
          reason,
        });
        return next(new Error("Unauthorized - Invalid token"));
      }

      socket.userId = decoded.userId;
      next();
    } catch (error) {
      realtimeSocketRejected.inc({ reason: "internal_error" });
      logger.error("Unexpected error in socket auth", {
        event: REALTIME_SOCKET_REJECTED,
        error: error.message,
      });
      next(new Error("Unauthorized"));
    }
  });

  // ── Connection lifecycle ─────────────────────────────────────────────────────
  io.on("connection", async (socket) => {
    const userId = socket.userId;

    realtimeSocketConnected.inc();
    userSocketMap[userId] = socket.id;

    await markOnline(userId);
    realtimePresenceGauge.set(Object.keys(userSocketMap).length);

    logger.info("Socket connected", {
      event: REALTIME_SOCKET_CONNECTED,
      userId,
      socketId: socket.id,
    });

    io.emit("getOnlineUsers", await getOnlineUsers());

    socket.on("disconnect", async () => {
      realtimeSocketDisconnected.inc();

      if (userSocketMap[userId] === socket.id) {
        delete userSocketMap[userId];
      }

      await markOffline(userId);
      realtimePresenceGauge.set(Object.keys(userSocketMap).length);

      logger.info("Socket disconnected", {
        event: REALTIME_SOCKET_DISCONNECTED,
        userId,
        socketId: socket.id,
      });

      io.emit("getOnlineUsers", await getOnlineUsers());
    });
  });

  return io;
}
