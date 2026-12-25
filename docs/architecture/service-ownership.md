# Service Ownership

## Ownership Boundaries

| Data / Concern       | Owned By         | No Other Service May…                    |
| -------------------- | ---------------- | ---------------------------------------- |
| User documents       | auth-service     | Read from authdb directly                |
| Password hashing     | auth-service     | Hash or compare passwords                |
| JWT signing          | auth-service     | Sign tokens (all others verify only)     |
| Message documents    | chat-service     | Write to chatdb directly                 |
| Cloudinary creds     | media-service    | Hold CLOUDINARY_* env vars               |
| Socket connections   | realtime-gateway | Manage socket state                      |
| Presence / online    | realtime-gateway | Store presence in Redis                  |

## Shared Concerns

- JWT secret is the only shared secret. All services that verify tokens use the same value.
- Redis is shared infrastructure; each service uses its own key namespace.
- `packages/shared` and `packages/observability` are shared code libraries, not services.

## Violation Detection

Unexpected service-to-service calls appear in the OpenTelemetry trace dependency graph
(Grafana Service Graph / Tempo). Any edge not listed in
`docs/architecture/service-dependency-map.md` is a boundary violation and must be fixed.
