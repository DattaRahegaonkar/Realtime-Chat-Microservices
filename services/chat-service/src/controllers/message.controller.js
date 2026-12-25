import Message from "../models/message.model.js";
import { publishMessageCreated } from "../publishers/message.publisher.js";
import logger from "../config/logger.js";
import {
  chatMessageSent,
  chatMessageSendFailed,
  chatHistoryFetched,
  dbOperationDuration,
} from "../config/metrics.js";
import { validateSendMessage } from "../../../../packages/shared/validators/message.validator.js";
import { CHAT_HISTORY_FETCHED, CHAT_MESSAGE_SENT, CHAT_MESSAGE_SEND_FAILED } from "../../../../packages/shared/constants/events.js";
import { REASON_EMPTY_MESSAGE, REASON_INVALID_RECEIVER } from "../../../../packages/shared/constants/errors.js";

/**
 * GET /api/messages/:id
 * Full two-way conversation history between the caller and user `id`.
 * No user lookups — rendering relies on frontend sidebar data.
 */
export const getMessages = async (req, res) => {
  const start = Date.now();
  try {
    const { id: peerUserId } = req.params;
    const myId = req.userId;

    if (!/^[0-9a-fA-F]{24}$/.test(peerUserId)) {
      chatMessageSendFailed.inc({ reason: REASON_INVALID_RECEIVER });
      return res.status(400).json({ message: "Invalid user id", reason: REASON_INVALID_RECEIVER });
    }

    const messages = await Message.findConversation(myId, peerUserId);

    dbOperationDuration.observe({ operation: "getMessages" }, (Date.now() - start) / 1000);
    chatHistoryFetched.inc();

    logger.info("Message history fetched", {
      event: CHAT_HISTORY_FETCHED,
      userId: myId,
      peerUserId,
      count: messages.length,
    });

    res.status(200).json(messages);
  } catch (error) {
    logger.error("Get messages error", {
      event: CHAT_HISTORY_FETCHED,
      error: error.message,
      stack: error.stack,
      userId: req.userId,
    });
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * POST /api/messages/send/:id
 * Saves the message to chatdb and publishes message.created to Redis.
 * The image field is a Cloudinary URL (frontend uploads directly since Phase 2).
 */
export const sendMessage = async (req, res) => {
  const start = Date.now();
  try {
    const { text, image } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.userId;

    const validationError = validateSendMessage({ text, image }, receiverId);
    if (validationError) {
      chatMessageSendFailed.inc({ reason: validationError.reason });
      logger.warn("Send message failed — validation", {
        event: CHAT_MESSAGE_SEND_FAILED,
        reason: validationError.reason,
        userId: senderId,
      });
      return res.status(400).json({ message: validationError.message, reason: validationError.reason });
    }

    if (!/^[0-9a-fA-F]{24}$/.test(receiverId)) {
      chatMessageSendFailed.inc({ reason: REASON_INVALID_RECEIVER });
      logger.warn("Send message failed — invalid receiver", {
        event: CHAT_MESSAGE_SEND_FAILED,
        reason: REASON_INVALID_RECEIVER,
        userId: senderId,
      });
      return res.status(400).json({ message: "Invalid receiver id", reason: REASON_INVALID_RECEIVER });
    }

    const newMessage = new Message({ senderId, receiverId, text, image });
    await newMessage.save();

    chatMessageSent.inc();
    dbOperationDuration.observe({ operation: "sendMessage" }, (Date.now() - start) / 1000);

    // Real-time delivery goes through Redis — chat-service holds no socket state.
    await publishMessageCreated(newMessage);

    logger.info("Message sent", {
      event: CHAT_MESSAGE_SENT,
      senderId,
      receiverId,
      messageId: newMessage._id.toString(),
      hasImage: Boolean(image),
    });

    res.status(201).json(newMessage);
  } catch (error) {
    chatMessageSendFailed.inc({ reason: "internal_error" });
    logger.error("Send message error", {
      event: CHAT_MESSAGE_SEND_FAILED,
      error: error.message,
      stack: error.stack,
      userId: req.userId,
      receiverId: req.params.id,
    });
    res.status(500).json({ error: "Internal server error" });
  }
};
