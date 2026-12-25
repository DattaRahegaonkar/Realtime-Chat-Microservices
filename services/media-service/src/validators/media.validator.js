const ALLOWED_FOLDERS = ["profiles", "messages"];

/**
 * Validate a signature request body.
 * @param {{ folder?: string }} body
 * @returns {{ reason: string, message: string } | null}
 */
export function validateSignatureRequest(body) {
  const { folder } = body || {};

  if (!folder) {
    return { reason: "missing_folder", message: "folder is required (profiles | messages)" };
  }

  if (!ALLOWED_FOLDERS.includes(folder)) {
    return {
      reason: "invalid_folder",
      message: `folder must be one of: ${ALLOWED_FOLDERS.join(", ")}`,
    };
  }

  return null;
}
