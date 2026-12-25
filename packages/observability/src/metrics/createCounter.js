import { registry, client } from "./registry.js";

/**
 * Create and register a labeled Counter.
 * Safe to call at module load time.
 *
 * @param {{ name: string, help: string, labelNames?: string[] }} options
 * @returns {import('prom-client').Counter}
 */
export function createCounter({ name, help, labelNames = [] }) {
  return new client.Counter({ name, help, labelNames, registers: [registry] });
}

/**
 * Create and register a Histogram.
 *
 * @param {{ name: string, help: string, labelNames?: string[], buckets?: number[] }} options
 * @returns {import('prom-client').Histogram}
 */
export function createHistogram({ name, help, labelNames = [], buckets }) {
  return new client.Histogram({ name, help, labelNames, buckets, registers: [registry] });
}

/**
 * Create and register a Gauge.
 *
 * @param {{ name: string, help: string, labelNames?: string[] }} options
 * @returns {import('prom-client').Gauge}
 */
export function createGauge({ name, help, labelNames = [] }) {
  return new client.Gauge({ name, help, labelNames, registers: [registry] });
}
