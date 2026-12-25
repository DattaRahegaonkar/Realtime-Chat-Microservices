import {
  createCounter,
  createHistogram,
} from "../../../../packages/observability/src/metrics/createCounter.js";

// Auth-service owns only these counters
export const authSignupSucceeded = createCounter({
  name: "auth_signup_succeeded_total",
  help: "Total successful signups",
});

export const authSignupFailed = createCounter({
  name: "auth_signup_failed_total",
  help: "Total failed signups",
  labelNames: ["reason"],
});

export const authLoginSucceeded = createCounter({
  name: "auth_login_succeeded_total",
  help: "Total successful logins",
});

export const authLoginFailed = createCounter({
  name: "auth_login_failed_total",
  help: "Total failed logins",
  labelNames: ["reason"],
});

export const dbOperationDuration = createHistogram({
  name: "db_operation_duration_seconds",
  help: "Duration of database operations in seconds",
  labelNames: ["operation"],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 3, 5],
});
