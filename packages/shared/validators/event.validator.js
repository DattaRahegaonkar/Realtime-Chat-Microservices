import { MESSAGE_CREATED_EVENT } from "../contracts/event.contract.js";

/**
 * Validate a message.created Redis event payload.
 * Returns null on success, or an error string on failure.
 *
 * @param {Object} payload
 * @returns {string | null}
 */
export function validateMessageCreatedEvent(payload) {
  if (!payload || typeof payload !== "object") {
    return "Payload must be an object.";
  }

  if (payload.event !== MESSAGE_CREATED_EVENT) {
    return `Invalid event type: ${payload.event}`;
  }

  if (!payload.messageId || !payload.senderId || !payload.receiverId) {
    return "Payload must include messageId, senderId and receiverId.";
  }

  if (!payload.text && !payload.image) {
    return "Payload must include at least text or image.";
  }

  return null;
}
