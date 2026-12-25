import { NodeSDK } from "@opentelemetry/sdk-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { Resource } from "@opentelemetry/resources";
import { SEMRESATTRS_SERVICE_NAME } from "@opentelemetry/semantic-conventions";

let sdk;

/**
 * Initialize OpenTelemetry tracing.
 * Must be called BEFORE any application module imports.
 *
 * @param {string} serviceName
 */
export function initTracing(serviceName) {
  const name = serviceName || process.env.OTEL_SERVICE_NAME || "unknown-service";
  const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT || "http://localhost:4318";

  const exporter = new OTLPTraceExporter({ url: `${endpoint}/v1/traces` });

  sdk = new NodeSDK({
    resource: new Resource({ [SEMRESATTRS_SERVICE_NAME]: name }),
    traceExporter: exporter,
    instrumentations: [
      getNodeAutoInstrumentations({
        // Reduce noise from internal file-system auto-instrumentation.
        "@opentelemetry/instrumentation-fs": { enabled: false },
      }),
    ],
  });

  sdk.start();

  process.on("SIGTERM", () => {
    sdk.shutdown().finally(() => process.exit(0));
  });
}
