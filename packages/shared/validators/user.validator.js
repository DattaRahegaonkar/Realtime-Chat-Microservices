import {
  REASON_MISSING_FIELDS,
  REASON_PASSWORD_TOO_SHORT,
  REASON_INVALID_USER_DATA,
} from "../constants/errors.js";

/**
 * Validate signup payload.
 * Returns null on success, or { reason, message } on failure.
 *
 * @param {{ fullName?: string, email?: string, password?: string }} data
 * @returns {{ reason: string, message: string } | null}
 */
export function validateSignup(data) {
  const { fullName, email, password } = data || {};

  if (!fullName?.trim() || !email?.trim() || !password) {
    return { reason: REASON_MISSING_FIELDS, message: "All fields are required." };
  }

  if (!/\S+@\S+\.\S+/.test(email)) {
    return { reason: REASON_INVALID_USER_DATA, message: "Invalid email format." };
  }

  if (password.length < 6) {
    return {
      reason: REASON_PASSWORD_TOO_SHORT,
      message: "Password must be at least 6 characters.",
    };
  }

  return null;
}

/**
 * Validate login payload.
 *
 * @param {{ email?: string, password?: string }} data
 * @returns {{ reason: string, message: string } | null}
 */
export function validateLogin(data) {
  const { email, password } = data || {};

  if (!email?.trim() || !password) {
    return { reason: REASON_MISSING_FIELDS, message: "Email and password are required." };
  }

  return null;
}
