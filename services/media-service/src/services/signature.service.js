import crypto from "crypto";
import { config } from "../config/env.js";

/**
 * Generate a Cloudinary upload signature for a direct browser upload.
 *
 * The browser uses this signature to upload directly to Cloudinary, so the
 * image never passes through any backend service as a base64 payload.
 *
 * @param {string} folder  - Cloudinary folder: "profiles" | "messages"
 * @returns {{ timestamp: number, signature: string, cloudName: string, apiKey: string, folder: string }}
 */
export function generateUploadSignature(folder = "uploads") {
  const timestamp = Math.round(Date.now() / 1000);

  // Parameters that will be signed — must match what the browser sends to Cloudinary
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;

  const signature = crypto
    .createHash("sha256")
    .update(paramsToSign + config.cloudinary.apiSecret)
    .digest("hex");

  return {
    timestamp,
    signature,
    cloudName: config.cloudinary.cloudName,
    apiKey:    config.cloudinary.apiKey,
    folder,
  };
}
