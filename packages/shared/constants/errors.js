/**
 * Machine-readable failure reasons.
 * Use these in the `reason` field of every failure log/event payload.
 */

// Auth reasons
export const REASON_MISSING_FIELDS        = "missing_fields";
export const REASON_PASSWORD_TOO_SHORT    = "password_too_short";
export const REASON_EMAIL_ALREADY_EXISTS  = "email_already_exists";
export const REASON_INVALID_USER_DATA     = "invalid_user_data";
export const REASON_USER_NOT_FOUND        = "user_not_found";
export const REASON_INCORRECT_PASSWORD    = "incorrect_password";
export const REASON_PROFILE_PIC_REQUIRED  = "profile_pic_required";

// Auth / token reasons
export const REASON_NO_TOKEN              = "no_token";
export const REASON_INVALID_TOKEN         = "invalid_token";
export const REASON_EXPIRED_TOKEN         = "expired_token";

// Chat reasons
export const REASON_EMPTY_MESSAGE         = "empty_message";
export const REASON_INVALID_RECEIVER      = "invalid_receiver";

// Media reasons
export const REASON_UPLOAD_FAILED         = "upload_failed";
export const REASON_INVALID_FILE_TYPE     = "invalid_file_type";

// Socket reasons
export const REASON_SOCKET_AUTH_FAILED    = "socket_auth_failed";

// Generic
export const REASON_INTERNAL_ERROR        = "internal_error";
export const REASON_DB_ERROR              = "db_error";
