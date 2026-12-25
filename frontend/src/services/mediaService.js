import { axiosInstance } from "../lib/axios.js";

/**
 * Upload an image file to Cloudinary using a presigned signature from media-service.
 *
 * Flow:
 *  1. Ask media-service for a Cloudinary upload signature.
 *  2. POST the file directly to Cloudinary with that signature.
 *  3. Return the resulting secure_url.
 *
 * @param {File|string} fileOrBase64 - File object or base64 data URL string.
 * @param {"profiles"|"messages"} folder
 * @returns {Promise<string>} Cloudinary secure_url
 */
export async function uploadToCloudinary(fileOrBase64, folder = "messages") {
  // 1. Get signature from media-service
  const { data: sigData } = await axiosInstance.post("/media/sign", { folder });
  const { timestamp, signature, cloudName, apiKey } = sigData;

  // 2. Build the multipart form for Cloudinary
  const formData = new FormData();

  if (typeof fileOrBase64 === "string") {
    // base64 data URL — convert to Blob for the upload
    const res = await fetch(fileOrBase64);
    const blob = await res.blob();
    formData.append("file", blob);
  } else {
    formData.append("file", fileOrBase64);
  }

  formData.append("api_key",   apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);
  formData.append("folder",    folder);

  // 3. Upload directly to Cloudinary
  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData }
  );

  if (!uploadRes.ok) {
    const err = await uploadRes.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Cloudinary upload failed (${uploadRes.status})`);
  }

  const data = await uploadRes.json();
  return data.secure_url;
}
