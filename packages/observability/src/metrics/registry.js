import client from "prom-client";

// One shared registry per process.
// Each service imports this and registers only its own counters.
const registry = new client.Registry();

// Attach default Node.js metrics (memory, CPU, event loop) to this registry.
client.collectDefaultMetrics({ register: registry });

export { registry, client };
