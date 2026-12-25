import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import { jsonFormat, prettyFormat } from "./format.js";

/**
 * Create a Winston logger for a named service.
 *
 * @param {string} serviceName
 * @returns {winston.Logger}
 */
export function createLogger(serviceName) {
  const usePretty = process.env.LOG_PRETTY === "1";
  const level = process.env.LOG_LEVEL || "info";

  const consoleTransport = new winston.transports.Console({
    format: usePretty ? prettyFormat(serviceName) : jsonFormat(serviceName),
  });

  const fileTransport = new DailyRotateFile({
    filename: `logs/${serviceName}-%DATE%.log`,
    datePattern: "YYYY-MM-DD",
    maxSize: "20m",
    maxFiles: "14d",
    zippedArchive: true,
    format: jsonFormat(serviceName),
  });

  return winston.createLogger({
    level,
    transports: [consoleTransport, fileTransport],
    exitOnError: false,
  });
}
