# Logging Standard

## Format

Every log line is a single JSON object on one line.

## Required Fields

| Field       | Type   | Description                                      |
| ----------- | ------ | ------------------------------------------------ |
| timestamp   | string | ISO 8601 with milliseconds                       |
| level       | string | error / warn / info / debug                      |
| service     | string | Service name (e.g. auth-service)                 |
| hostname    | string | OS hostname                                      |
| trace_id    | string | W3C trace ID (empty string if no active trace)   |
| span_id     | string | W3C span ID (empty string if no active span)     |
| event       | string | Machine-readable event name from the catalog     |
| message     | string | Human-readable description                       |

Additional fields use flat snake_case naming.

## Levels

| Level | When to use                                          |
| ----- | ---------------------------------------------------- |
| error | Unhandled exceptions, HTTP 5xx, DB failures          |
| warn  | Expected rejections (invalid input, 4xx, auth fail)  |
| info  | Business events (login, message sent)                |
| debug | Disabled by default; verbose internal state          |

## Rules

- One request → one summary log line.
- Passwords and message bodies must never appear.
- Email and userId must be hashed (`hashPII`) when logged outside of info-level business events.
- Use the event catalog (`packages/shared/constants/events.js`) for every `event` field.
- Every failure must include a `reason` from `packages/shared/constants/errors.js`.

## Local Development

Set `LOG_PRETTY=1` for colourised, readable output. JSON format is always used in production.
