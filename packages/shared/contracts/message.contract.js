/**
 * Message contract — shared shape of a message object passed between services.
 *
 * @typedef {Object} MessageContract
 * @property {string}      _id         - MongoDB ObjectId as string.
 * @property {string}      senderId    - Sender user ObjectId as string.
 * @property {string}      receiverId  - Receiver user ObjectId as string.
 * @property {string|null} text        - Message text, or null if image-only.
 * @property {string|null} image       - Cloudinary URL, or null if text-only.
 * @property {string}      createdAt   - ISO 8601 timestamp.
 * @property {string}      updatedAt   - ISO 8601 timestamp.
 */

/**
 * Normalize a Mongoose message document to the shared contract shape.
 *
 * @param {Object} msgDoc - Mongoose message document.
 * @returns {MessageContract}
 */
export function toMessageContract(msgDoc) {
  return {
    _id: msgDoc._id.toString(),
    senderId: msgDoc.senderId.toString(),
    receiverId: msgDoc.receiverId.toString(),
    text: msgDoc.text || null,
    image: msgDoc.image || null,
    createdAt: msgDoc.createdAt,
    updatedAt: msgDoc.updatedAt,
  };
}
