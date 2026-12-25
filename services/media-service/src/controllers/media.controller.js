import { generateUploadSignature } from "../services/signature.service.js";
import { validateSignatureRequest } from "../validators/media.validator.js";
import { mediaSignatureIssued, mediaUploadFailed } from "../config/metrics.js";
import logger from "../config/logger.js";
import {
  MEDIA_SIGNATURE_ISSUED,
  MEDIA_UPLOAD_FAILED,
} from "../../../../packages/shared/constants/events.js";
import { REASON_INVALID_FILE_TYPE } from "../../../../packages/shared/constants/errors.js";

/**
 * POST /api/media/sign
 * Body: { folder: "profiles" | "messages" }
 *
 * Returns a Cloudinary upload signature the browser uses to upload directly.
 * Flow:
 *   1. Browser calls POST /api/media/sign  → gets { timestamp, signature, cloudName, apiKey, folder }
 *   2. Browser POSTs the file directly to https://api.cloudinary.com/v1_1/{cloudName}/image/upload
 *      with the signature params included.
 *   3. Browser receives { secure_url } from Cloudinary.
 *   4. Browser sends the URL to auth-service (profile pic) or chat-service (message image).
 */
export const getUploadSignature = (req, res) => {
  try {
    const validationError = validateSignatureRequest(req.body);
    if (validationError) {
      mediaUploadFailed.inc({ reason: validationError.reason });
      logger.warn("Signature request invalid", {
        event: MEDIA_UPLOAD_FAILED,
        reason: validationError.reason,
        userId: req.userId,
        ip: req.ip,
      });
      return res.status(400).json({ message: validationError.message, reason: validationError.reason });
    }

    const { folder } = req.body;
    const signatureData = generateUploadSignature(folder);

    mediaSignatureIssued.inc();
    logger.info("Upload signature issued", {
      event: MEDIA_SIGNATURE_ISSUED,
      folder,
      userId: req.userId,
      ip: req.ip,
    });

    res.status(200).json(signatureData);
  } catch (error) {
    mediaUploadFailed.inc({ reason: "internal_error" });
    logger.error("Signature generation error", {
      event: MEDIA_UPLOAD_FAILED,
      error: error.message,
      stack: error.stack,
      userId: req.userId,
      ip: req.ip,
    });
    res.status(500).json({ message: "Internal server error" });
  }
};
