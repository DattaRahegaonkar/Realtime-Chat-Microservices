import { createHistogram, createCounter } from "./createCounter.js";

// Route-template labels — never raw req.path (avoids unbounded cardinality).
const httpRequestDuration = createHistogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds.",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.05, 0.1, 0.3, 0.5, 1, 3, 5],
});

const httpRequestTotal = createCounter({
  name: "http_requests_total",
  help: "Total number of HTTP requests.",
  labelNames: ["method", "route", "status_code"],
});

const httpErrorTotal = createCounter({
  name: "http_errors_total",
  help: "Total number of HTTP error responses (4xx/5xx).",
  labelNames: ["status_code"],
});

/**
 * Express middleware: records duration, total and error counters per request.
 * Uses req.route.path (the Express route template) rather than req.path.
 */
export function httpMetricsMiddleware(req, res, next) {
  const start = Date.now();

  res.on("finish", () => {
    // Fall back to req.path only if the route hasn't been matched yet.
    const route = req.route?.path ?? req.path ?? "unknown";
    const labels = { method: req.method, route, status_code: res.statusCode };
    const duration = (Date.now() - start) / 1000;

    httpRequestDuration.observe(labels, duration);
    httpRequestTotal.inc(labels);

    if (res.statusCode >= 400) {
      httpErrorTotal.inc({ status_code: res.statusCode });
    }
  });

  next();
}
