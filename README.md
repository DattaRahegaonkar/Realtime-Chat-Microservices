# Online Chatting App

A real-time chat application built on five independent Node.js microservices.

## Quick Start (Windows)

```powershell
cd C:\Users\raheg\Desktop\Online-Chat-App

# Install all workspace dependencies (once, and after any dependency changes)
npm install

# Start everything — Redis, all services and the frontend
# Double-click start-all.bat, or from a terminal:
.\start-all.bat

# Verify the stack with the smoke test
$env:BASE_URL="http://localhost:8081"; npm run smoke-test
```

> **Gateway port:** Windows port 8080 is forwarded by `wslrelay` to Jenkins
> inside WSL, so the gateway runs on **8081**. Restore 8080 by stopping Jenkins
> inside WSL: `wsl -d Ubuntu -u root -- service jenkins stop`.

## Architecture

| Service          | Port | Description                             |
| ---------------- | ---- | --------------------------------------- |
| Gateway          | 8081 | Single entry point, routing, rate limit |
| Auth Service     | 5001 | Signup, login, logout, profile, users   |
| Chat Service     | 5002 | Message history and sending             |
| Media Service    | 5003 | Cloudinary presigned uploads            |
| Realtime Gateway | 5004 | Socket.io, presence, message fan-out    |
| Frontend         | 5173 | React/Vite SPA                          |

## Repository Layout

```
├── frontend/          React application
├── services/          Five independent Node.js microservices
│   ├── gateway/
│   ├── auth-service/
│   ├── chat-service/
│   ├── media-service/
│   └── realtime-gateway/
├── packages/
│   ├── shared/        Contracts, validators and constants
│   └── observability/ Logger, metrics, tracing, helpers
├── scripts/           Dev runner and smoke test
└── docs/              Architecture, observability and runbooks
```

## Environment Setup

Each service has a `.env.example`. Copy it to `.env` and fill in the values:

```powershell
copy services\auth-service\.env.example     services\auth-service\.env
copy services\chat-service\.env.example     services\chat-service\.env
copy services\media-service\.env.example    services\media-service\.env
copy services\realtime-gateway\.env.example services\realtime-gateway\.env
copy services\gateway\.env.example          services\gateway\.env
copy frontend\.env.example                  frontend\.env
```

## Supporting Dependencies

- **MongoDB** on port 27017 — `authDB` (users) and `chatdb` (messages)
- **Redis** on port 6379 — started automatically by `start-all.bat` (Scoop install)

## Documentation

- `docs/architecture/` — Service ownership, dependency map, system architecture
- `docs/observability/` — Logging, metrics and tracing standards
- `docs/runbooks/` — Troubleshooting and incident response
