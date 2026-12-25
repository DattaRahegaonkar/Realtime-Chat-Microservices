import { redisPublisher } from "../services/redis.js";
import logger from "../config/logger.js";
import { chatMessagePublished } from "../config/metrics.js";
import {
  buildMessageCreatedEvent,
  MESSAGE_CREATED_EVENT,
} from "../../../../packages/shared/contracts/event.contract.js";
import { validateMessageCreatedEvent } from "../../../../packages/shared/validators/event.validator.js";
import { CHAT_MESSAGE_PUBLISHED } from "../../../../packages/shared/constants/events.js";
import { getCurrentTraceContext } from "../../../../packages/observability/src/tracing/propagation.js";

export const MESSAGE_CREATED_CHANNEL = MESSAGE_CREATED_EVENT;

/**
 * Publish a message.created event to Redis so realtime-gateway (Phase 4)
 * or the interim monolith subscriber can deliver it over sockets.
 *
 * @param {Object} savedMessage - Freshly saved Mongoose message doc.
 */
export async function publishMessageCreated(savedMessage) {
  const traceContext = getCurrentTraceContext();

  const payload = buildMessageCreatedEvent(
    {
      _id: savedMessage._id.toString(),
      senderId: savedMessage.senderId.toString(),
      receiverId: savedMessage.receiverId.toString(),
      text: savedMessage.text || null,
      image: savedMessage.image || null,
      createdAt: savedMessage.createdAt,
    },
    traceContext
  );

  const validationError = validateMessageCreatedEvent(payload);
  if (validationError) {
    logger.warn("Refusing to publish invalid event", {
      event: CHAT_MESSAGE_PUBLISHED,
      reason: validationError,
    });
    return;
  }

  await redisPublisher.publish(MESSAGE_CREATED_CHANNEL, JSON.stringify(payload));

  chatMessagePublished.inc();

  logger.info("Message published", {
    event: CHAT_MESSAGE_PUBLISHED,
    messageId: payload.messageId,
    receiverId: payload.receiverId,
    trace_id: payload.traceId,
  });
}
