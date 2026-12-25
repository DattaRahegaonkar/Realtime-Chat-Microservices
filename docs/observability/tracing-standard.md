# Tracing Standard

## SDK

OpenTelemetry JavaScript SDK (`@opentelemetry/sdk-node`).

## Initialization

Call `initTracing(serviceName)` from `packages/observability` at the very top of
`server.js`, before any other imports, so auto-instrumentation patches the HTTP and
Mongoose clients before they are loaded.

## Auto-Instrumented Libraries

- HTTP (Node.js http/https)
- Express
- Mongoose
- ioredis
- Socket.io

## Export

OTLP/HTTP to Tempo at `OTEL_EXPORTER_OTLP_ENDPOINT` (default `http://localhost:4318`).
Traces are silently dropped when no endpoint is reachable (dev without Tempo).

## Propagation

W3C `traceparent` header for HTTP calls between services.

For Redis `message.created` events, include `traceId` and `spanId` fields in the
payload (see `packages/shared/contracts/event.contract.js`) so the trace context
carries from chat-service into realtime-gateway.

## Consistency

The same `trace_id` must appear in every log line produced during a request.
`getCurrentTraceContext()` from `packages/observability` reads the active span.
