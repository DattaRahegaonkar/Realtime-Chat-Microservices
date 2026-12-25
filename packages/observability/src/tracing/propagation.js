import { context, trace, propagation } from "@opentelemetry/api";

/**
 * Extract the current trace context (traceId, spanId) from the active span.
 * Used to inject trace context into Redis event payloads.
 *
 * @returns {{ traceId: string, spanId: string }}
 */
export function getCurrentTraceContext() {
  const span = trace.getActiveSpan();
  if (!span) return { traceId: "", spanId: "" };

  const ctx = span.spanContext();
  return {
    traceId: ctx.traceId || "",
    spanId: ctx.spanId || "",
  };
}

/**
 * Inject W3C traceparent headers into an outgoing carrier object (e.g. HTTP headers).
 *
 * @param {Object} carrier
 */
export function injectTraceHeaders(carrier) {
  propagation.inject(context.active(), carrier);
}

/**
 * Extract trace context from incoming W3C traceparent headers.
 *
 * @param {Object} carrier
 * @returns {import('@opentelemetry/api').Context}
 */
export function extractTraceContext(carrier) {
  return propagation.extract(context.active(), carrier);
}
