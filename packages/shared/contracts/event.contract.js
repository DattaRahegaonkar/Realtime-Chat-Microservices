/**
 * Redis event contract — shape of the message.created payload published
 * by chat-service and consumed by realtime-gateway.
 *
 * @typedef {Object} MessageCreatedEvent
 * @property {string} event       - Always "message.created".
 * @property {string} messageId   - MongoDB ObjectId as string.
 * @property {string} senderId    - Sender user ObjectId as string.
 * @property {string} receiverId  - Receiver user ObjectId as string.
 * @property {string|null} text   - Message text.
 * @property {string|null} image  - Cloudinary image URL.
 * @property {string} createdAt   - ISO 8601 timestamp.
 * @property {string} traceId     - W3C trace ID for context propagation.
 * @property {string} spanId      - W3C span ID for context propagation.
 */

export const MESSAGE_CREATED_EVENT = "message.created";

/**
 * Build a message.created Redis payload.
 *
 * @param {import('./message.contract.js').MessageContract} message
 * @param {{ traceId: string, spanId: string }} traceContext
 * @returns {MessageCreatedEvent}
 */
export function buildMessageCreatedEvent(message, traceContext = {}) {
  return {
    event: MESSAGE_CREATED_EVENT,
    messageId: message._id,
    senderId: message.senderId,
    receiverId: message.receiverId,
    text: message.text || null,
    image: message.image || null,
    createdAt: message.createdAt,
    traceId: traceContext.traceId || "",
    spanId: traceContext.spanId || "",
  };
}
