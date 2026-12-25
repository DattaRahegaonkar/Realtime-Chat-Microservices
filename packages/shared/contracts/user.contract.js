/**
 * User contract — shared shape of a user object passed between services.
 *
 * @typedef {Object} UserContract
 * @property {string} _id          - MongoDB ObjectId as string.
 * @property {string} fullName     - Display name.
 * @property {string} email        - Email address (treat as PII).
 * @property {string} profilePic   - Cloudinary URL or empty string.
 * @property {string} createdAt    - ISO 8601 timestamp.
 * @property {string} updatedAt    - ISO 8601 timestamp.
 */

/**
 * Public user shape returned from auth-service to other services or the frontend.
 * Never includes the password field.
 *
 * @param {Object} userDoc - Mongoose user document.
 * @returns {UserContract}
 */
export function toPublicUser(userDoc) {
  return {
    _id: userDoc._id.toString(),
    fullName: userDoc.fullName || "",
    email: userDoc.email,
    profilePic: userDoc.profilePic || "",
    createdAt: userDoc.createdAt,
    updatedAt: userDoc.updatedAt,
  };
}
