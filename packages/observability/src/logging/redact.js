import crypto from "crypto";

/**
 * One-way hash for PII fields (email, userId).
 * Consistent within a process — not reversible.
 *
 * @param {string} value
 * @returns {string}
 */
export function hashPII(value) {
  if (!value) return "";
  return crypto.createHash("sha256").update(String(value)).digest("hex").slice(0, 16);
}

/**
 * Fields that must never appear in logs as plaintext.
 */
const BLOCKED_FIELDS = new Set(["password", "passwordHash", "token", "jwt", "secret"]);

/**
 * Recursively redact blocked fields from a metadata object.
 *
 * @param {Object} obj
 * @returns {Object}
 */
export function redactSensitive(obj) {
  if (!obj || typeof obj !== "object") return obj;

  return Object.fromEntries(
    Object.entries(obj).map(([key, value]) => {
      if (BLOCKED_FIELDS.has(key)) return [key, "[REDACTED]"];
      if (value && typeof value === "object") return [key, redactSensitive(value)];
      return [key, value];
    })
  );
}
