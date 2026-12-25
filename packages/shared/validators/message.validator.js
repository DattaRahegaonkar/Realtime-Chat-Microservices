import { REASON_EMPTY_MESSAGE, REASON_INVALID_RECEIVER } from "../constants/errors.js";

/**
 * Validate a send-message payload.
 * Returns null on success, or { reason, message } on failure.
 *
 * @param {{ text?: string, image?: string }} body
 * @param {string} receiverId
 * @returns {{ reason: string, message: string } | null}
 */
export function validateSendMessage(body, receiverId) {
  if (!receiverId?.trim()) {
    return { reason: REASON_INVALID_RECEIVER, message: "Receiver ID is required." };
  }

  const { text, image } = body || {};
  if (!text?.trim() && !image?.trim()) {
    return { reason: REASON_EMPTY_MESSAGE, message: "Message must contain text or an image." };
  }

  return null;
}
