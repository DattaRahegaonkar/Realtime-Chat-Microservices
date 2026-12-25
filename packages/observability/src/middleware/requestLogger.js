import { getCurrentTraceContext } from "../tracing/propagation.js";

/**
 * Express middleware: emits one structured summary log line per request.
 * Fields: method, route, status_code, duration_ms, trace_id, span_id.
 *
 * @param {import('winston').Logger} logger
 */
export function requestLogger(logger) {
  return (req, res, next) => {
    const start = Date.now();

    res.on("finish", () => {
      const route = req.route?.path ?? req.path ?? "unknown";
      const duration_ms = Date.now() - start;
      const { traceId, spanId } = getCurrentTraceContext();
      const level = res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info";

      logger[level]("HTTP request", {
        event: "http_request",
        method: req.method,
        route,
        status_code: res.statusCode,
        duration_ms,
        trace_id: traceId,
        span_id: spanId,
      });
    });

    next();
  };
}
