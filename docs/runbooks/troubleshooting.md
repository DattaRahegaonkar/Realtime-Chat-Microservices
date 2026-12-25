# Troubleshooting

## Service won't start

1. Check the service `.env` file exists and all required vars are set (compare against `.env.example`).
2. Check `node_modules` is installed: `npm install` inside the service directory.
3. Check the port isn't already in use: `ss -ltn | grep <port>` (Linux) or `netstat -ano | findstr <port>` (Windows).

## MongoDB connection fails

- Confirm MongoDB is running on the expected port (27017 for monolith, 27018 for authdb, 27019 for chatdb).
- Check `MONGODB_URI` in the service `.env`.
- Check `/health` endpoint — `database` field shows `connected` or `disconnected`.

## Redis connection fails

- Confirm Redis is running: `redis-cli ping` should return `PONG`.
- Check `REDIS_URL` in chat-service and realtime-gateway `.env`.

## JWT errors (401 Unauthorized)

- Confirm all services that verify JWTs share the same `JWT_SECRET` value.
- Cookies: `COOKIE_SECURE=false` is required when running over plain HTTP locally.

## Socket.io not connecting

- Confirm `CORS_ORIGINS` in realtime-gateway `.env` includes the frontend origin.
- Confirm the gateway proxies `/socket.io/` with WebSocket upgrade headers.

## Smoke test fails

Run `node scripts/smoke-test.mjs` and read the first failing assertion.
Common causes: service not started, wrong `BASE_URL`, auth cookie not persisted between requests.
