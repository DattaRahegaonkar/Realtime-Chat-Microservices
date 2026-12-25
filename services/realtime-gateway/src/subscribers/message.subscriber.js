import { redisSubscriber } from "../services/redis.js";
import { getIo, getReceiverSocketId } from "../socket/realtime.js";
import logger from "../config/logger.js";
import { realtimeMessageDelivered } from "../config/metrics.js";
import { validateMessageCreatedEvent } from "../../../../packages/shared/validators/event.validator.js";
import { MESSAGE_CREATED_EVENT } from "../../../../packages/shared/contracts/event.contract.js";
import { REALTIME_MESSAGE_DELIVERED } from "../../../../packages/shared/constants/events.js";

export const MESSAGE_CREATED_CHANNEL = MESSAGE_CREATED_EVENT;

/**
 * Subscribe to the Redis message.created channel published by chat-service
 * and fan each message out to the receiver's socket when online.
 */
export async function subscribeMessageChannel() {
  await redisSubscriber.subscribe(MESSAGE_CREATED_CHANNEL);

  redisSubscriber.on("message", async (channel, raw) => {
    if (channel !== MESSAGE_CREATED_CHANNEL) return;

    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      logger.warn("Ignoring malformed Redis payload", { channel });
      return;
    }

    const validationError = validateMessageCreatedEvent(payload);
    if (validationError) {
      logger.warn("Ignoring invalid message.created payload", {
        channel,
        reason: validationError,
      });
      return;
    }

    const message = {
      _id: payload.messageId,
      senderId: payload.senderId,
      receiverId: payload.receiverId,
      text: payload.text,
      image: payload.image,
      createdAt: payload.createdAt,
    };

    const receiverSocketId = getReceiverSocketId(payload.receiverId);
    const delivered = Boolean(receiverSocketId);

    if (receiverSocketId) {
      getIo().to(receiverSocketId).emit("newMessage", message);
    }

    realtimeMessageDelivered.inc({ delivered: String(delivered) });

    logger.info("Message delivered", {
      event: REALTIME_MESSAGE_DELIVERED,
      messageId: payload.messageId,
      receiverId: payload.receiverId,
      delivered,
      trace_id: payload.traceId,
    });
  });

  logger.info("Subscribed to message.created", {
    event: "redis_subscribed",
    channel: MESSAGE_CREATED_CHANNEL,
  });
}
