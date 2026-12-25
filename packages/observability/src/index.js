// Logging
export { createLogger } from "./logging/createLogger.js";
export { hashPII, redactSensitive } from "./logging/redact.js";

// Metrics
export { registry, client } from "./metrics/registry.js";
export { createCounter, createHistogram, createGauge } from "./metrics/createCounter.js";
export { httpMetricsMiddleware } from "./metrics/httpMetrics.js";

// Tracing
export { initTracing } from "./tracing/tracing.js";
export { getCurrentTraceContext, injectTraceHeaders, extractTraceContext } from "./tracing/propagation.js";

// Middleware
export { requestLogger } from "./middleware/requestLogger.js";
export { errorLogger } from "./middleware/errorLogger.js";

// Helpers
export { registerHealthRoute, registerStatelessHealthRoute } from "./helpers/health.js";
export { connectDB } from "./helpers/database.js";

/**
 * Initialize all observability concerns for a service.
 * Call this at the top of server.js, before any other imports.
 *
 * @param {{ serviceName: string, port: number }} options
 * @returns {{ logger: import('winston').Logger }}
 */
export async function initObservability({ serviceName, port }) {
  const { initTracing } = await import("./tracing/tracing.js");
  const { createLogger } = await import("./logging/createLogger.js");

  initTracing(serviceName);

  const logger = createLogger(serviceName);

  logger.info("Observability initialized", {
    event: "server_started",
    service: serviceName,
    port,
  });

  return { logger };
}
