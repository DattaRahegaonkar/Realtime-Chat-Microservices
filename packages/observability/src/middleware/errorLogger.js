import { getCurrentTraceContext } from "../tracing/propagation.js";

/**
 * Express error middleware: logs unhandled errors and returns 500.
 * Must be registered AFTER all routes.
 *
 * @param {import('winston').Logger} logger
 */
export function errorLogger(logger) {
  // eslint-disable-next-line no-unused-vars
  return (err, req, res, next) => {
    const { traceId, spanId } = getCurrentTraceContext();

    logger.error("Unhandled error", {
      event: "unhandled_error",
      method: req.method,
      path: req.path,
      error: err.message,
      stack: err.stack,
      trace_id: traceId,
      span_id: spanId,
    });

    res.status(500).json({ message: "Internal server error" });
  };
}
