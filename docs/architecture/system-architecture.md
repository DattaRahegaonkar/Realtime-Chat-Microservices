# System Architecture

> Status: Phase 0 — monolith modularization in progress.

## Overview

The Online Chatting App is migrating from a single Express/Socket.io backend to five
independent Node.js microservices using the strangler-fig pattern.

## Service Map

| Service          | Port | Responsibility                              | Database       |
| ---------------- | ---- | ------------------------------------------- | -------------- |
| gateway          | 8080 | Routing, CORS, rate limiting                | —              |
| auth-service     | 5001 | Auth, profiles, user directory              | MongoDB authdb |
| chat-service     | 5002 | Message history and sending                 | MongoDB chatdb |
| media-service    | 5003 | Cloudinary presigned uploads                | —              |
| realtime-gateway | 5004 | Socket.io, presence, message fan-out        | Redis          |

## Data Flow

```
Browser
  │
  └─► Gateway (:8080)
        ├─► /api/auth/*       → auth-service (:5001)
        ├─► /api/messages/*   → chat-service (:5002)
        ├─► /api/media/*      → media-service (:5003)
        └─► /socket.io/       → realtime-gateway (:5004)

chat-service ──publish──► Redis ──subscribe──► realtime-gateway ──emit──► Browser
```

## Current Phase

See `docs/migration/microservices-migration-plan.md` for the full migration plan and
current phase status.
