import { createCounter, createGauge } from "../../../../packages/observability/src/metrics/createCounter.js";

export const realtimeSocketConnected = createCounter({
  name: "realtime_socket_connected_total",
  help: "Total socket connections accepted",
});

export const realtimeSocketRejected = createCounter({
  name: "realtime_socket_rejected_total",
  help: "Total socket handshakes rejected",
  labelNames: ["reason"],
});

export const realtimeSocketDisconnected = createCounter({
  name: "realtime_socket_disconnected_total",
  help: "Total socket disconnections",
});

export const realtimePresenceGauge = createGauge({
  name: "realtime_online_users",
  help: "Number of currently online users",
});

export const realtimeMessageDelivered = createCounter({
  name: "realtime_message_delivered_total",
  help: "Total message.created events delivered over sockets",
  labelNames: ["delivered"],
});
