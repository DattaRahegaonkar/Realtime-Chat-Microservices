# Metrics Standard

## Tooling

prom-client with one shared registry per process (`packages/observability/src/metrics/registry.js`).

## Naming

Counter names align with business-event names from the catalog.
Example: `auth_signup_succeeded_total`, `chat_message_sent_total`.

## Cardinality Rules

- Route labels must use route templates (e.g. `/api/messages/:id`), never raw paths.
- Never use user IDs, emails or message content as label values.
- Status code labels are allowed (finite cardinality).

## Required Metrics Per Service

Every service exposes:
- Default Node.js metrics (memory, CPU, event loop) via `collectDefaultMetrics`.
- `http_request_duration_seconds` histogram with `method`, `route`, `status_code` labels.
- `http_requests_total` counter with `method`, `route`, `status_code` labels.
- `http_errors_total` counter with `status_code` label.

Each service additionally registers only the counters it owns (see the business-event catalog).

## Scrape Endpoint

Every service exposes `/metrics` in Prometheus text format.
