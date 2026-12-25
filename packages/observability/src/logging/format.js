import winston from "winston";
import os from "os";

const HOSTNAME = os.hostname();

/**
 * JSON format — one structured line per log entry.
 * Required fields: timestamp, level, service, hostname, trace_id, span_id, event.
 */
export const jsonFormat = (serviceName) =>
  winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DDTHH:mm:ss.SSSZ" }),
    winston.format.errors({ stack: true }),
    winston.format.printf((info) => {
      const { timestamp, level, message, event, trace_id, span_id, ...rest } = info;

      const line = {
        timestamp,
        level,
        service: serviceName,
        hostname: HOSTNAME,
        trace_id: trace_id || "",
        span_id: span_id || "",
        event: event || "",
        message,
        ...rest,
      };

      return JSON.stringify(line);
    })
  );

/**
 * Pretty format for local development (LOG_PRETTY=1).
 * Still backed by the same JSON data — just more readable in a terminal.
 */
export const prettyFormat = (serviceName) =>
  winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.colorize(),
    winston.format.printf((info) => {
      const { timestamp, level, message, event, trace_id, ...rest } = info;
      const meta = Object.keys(rest).length ? ` ${JSON.stringify(rest)}` : "";
      const traceStr = trace_id ? ` [trace:${trace_id.slice(0, 8)}]` : "";
      return `${timestamp} [${level}] [${serviceName}]${traceStr} ${event ? `{${event}} ` : ""}${message}${meta}`;
    })
  );
