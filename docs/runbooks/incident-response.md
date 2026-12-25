# Incident Response

## Rollback Procedure

The strangler-fig pattern means rollback is always a gateway routing change.

1. Identify which service phase introduced the regression.
2. In `services/gateway/src/routes/`, revert the affected proxy target back to the monolith port.
3. Restart the gateway.
4. Verify the smoke test passes: `node scripts/smoke-test.mjs`.
5. Investigate the extracted service independently before re-attempting extraction.

## Phase Rollback Map

| Phase | Rollback Action                                              |
| ----- | ------------------------------------------------------------ |
| 1     | Route `/api/auth/*` back to monolith                         |
| 2     | Route `/api/media/*` back to monolith; restore base64 upload |
| 3     | Route `/api/messages/*` back to monolith                     |
| 4     | Route `/socket.io/` back to monolith                         |

## Signals to Watch

- `/health` returns `database: disconnected` → DB connectivity issue.
- `/metrics` shows rising `http_errors_total{status_code="5xx"}` → service errors.
- Smoke test 401 on check-auth after login → JWT secret mismatch or cookie not set.
- Socket disconnections after chat-service restart → realtime-gateway lost Redis subscription.
