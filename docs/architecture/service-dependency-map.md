# Service Dependency Map

Expected service-to-service dependencies derived from OpenTelemetry traces.
Any dependency not listed here is a boundary violation.

## Expected Edges

```
gateway           → auth-service
gateway           → chat-service
gateway           → media-service
gateway           → realtime-gateway
auth-service      → MongoDB (authdb)
chat-service      → MongoDB (chatdb)
chat-service      → Redis
realtime-gateway  → Redis
```

## Forbidden Edges

```
chat-service      → auth-service      (must not look up users directly)
chat-service      → media-service     (frontend handles upload flow)
realtime-gateway  → auth-service      (verify JWT locally using shared secret)
realtime-gateway  → chat-service      (consume Redis events, not HTTP)
media-service     → auth-service      (verify JWT locally using shared secret)
media-service     → chat-service      (no data dependency)
```

## Monitoring

Grafana Service Graph (powered by Tempo traces) will surface all actual edges at runtime.
Alert if any forbidden edge appears.
