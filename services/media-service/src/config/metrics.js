import { createCounter } from "../../../../packages/observability/src/metrics/createCounter.js";

export const mediaSignatureIssued = createCounter({
  name: "media_signature_issued_total",
  help: "Total number of upload signatures issued",
});

export const mediaUploadFailed = createCounter({
  name: "media_upload_failed_total",
  help: "Total number of failed upload attempts",
  labelNames: ["reason"],
});
