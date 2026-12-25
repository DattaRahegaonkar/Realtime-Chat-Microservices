import { createProxyMiddleware } from "http-proxy-middleware";
import { config } from "../config/env.js";
import logger from "../config/logger.js";

// Proxies are mounted at the Express ROOT inside guard middlewares that match
// the URL prefix explicitly (see app.js). They must NOT be mounted on a path
// prefix like app.use("/api/auth", proxy): Express strips that prefix from
// req.url before forwarding, which breaks downstream service routing.

function makeProxy(target, name) {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    on: {
      error: (err, req, res) => {
        logger.error("Proxy error", {
          event: "proxy_error",
          service: name,
          target,
          path: req.url,
          error: err.message,
        });
        if (res && !res.headersSent) {
          res.status(502).json({ message: `${name} unavailable` });
        }
      },
    },
  });
}

// ── Routing table ──────────────────────────────────────────────────────────────
// Phase 1: /api/auth/*        → auth-service
// Phase 2: /api/media/*       → media-service
// Phase 3: /api/messages/users → auth-service (rewritten to /api/auth/users)
//          /api/messages/*     → chat-service
// Phase 4: /socket.io/         → realtime-gateway (WebSocket upgrade supported)

export const authProxy = makeProxy(config.services.auth, "auth-service");

export const mediaProxy = makeProxy(config.services.media, "media-service");

export const chatProxy = makeProxy(config.services.chat, "chat-service");

// Must be guarded BEFORE chatProxy — the static /users path wins over /:id.
export const sidebarUsersProxy = createProxyMiddleware({
  target: config.services.auth,
  changeOrigin: true,
  pathRewrite: { "^/api/messages/users": "/api/auth/users" },
  on: {
    error: (err, req, res) => {
      logger.error("Proxy error", {
        event: "proxy_error",
        service: "auth-service-sidebar",
        path: req.url,
        error: err.message,
      });
      if (res && !res.headersSent) {
        res.status(502).json({ message: "auth-service unavailable" });
      }
    },
  },
});

// WebSocket-capable proxy for socket.io — upgrade headers required.
// The HTTP branch handles polling transports; server.js binds socketProxy.upgrade.
export const socketProxy = createProxyMiddleware({
  target: config.services.realtime,
  changeOrigin: true,
  ws: true,
  on: {
    error: (err, req, res) => {
      logger.error("Socket proxy error", {
        event: "proxy_error",
        service: "realtime-gateway",
        error: err.message,
      });
      if (res && !res.headersSent) {
        res.status(502).json({ message: "Realtime service unavailable" });
      }
    },
  },
});
