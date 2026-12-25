import { createCounter, createHistogram } from "../../../../packages/observability/src/metrics/createCounter.js";

export const chatMessageSent = createCounter({
  name: "chat_message_sent_total",
  help: "Total messages sent",
});

export const chatMessageSendFailed = createCounter({
  name: "chat_message_send_failed_total",
  help: "Total failed message sends",
  labelNames: ["reason"],
});

export const chatMessagePublished = createCounter({
  name: "chat_message_published_total",
  help: "Total message.created events published to Redis",
});

export const chatHistoryFetched = createCounter({
  name: "chat_history_fetched_total",
  help: "Total message-history fetches",
});

export const dbOperationDuration = createHistogram({
  name: "db_operation_duration_seconds",
  help: "Duration of database operations in seconds",
  labelNames: ["operation"],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 3, 5],
});
