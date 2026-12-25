/**
 * Business-event catalog.
 * Every log line and metric counter name must use one of these values as the `event` field.
 */

// Auth-service events
export const AUTH_SIGNUP_SUCCEEDED     = "auth_signup_succeeded";
export const AUTH_SIGNUP_FAILED        = "auth_signup_failed";
export const AUTH_LOGIN_SUCCEEDED      = "auth_login_succeeded";
export const AUTH_LOGIN_FAILED         = "auth_login_failed";
export const AUTH_LOGOUT_SUCCEEDED     = "auth_logout_succeeded";
export const AUTH_PROFILE_UPDATED      = "auth_profile_updated";
export const AUTH_CHECK_SUCCEEDED      = "auth_check_succeeded";

// Chat-service events
export const CHAT_SIDEBAR_FETCHED      = "chat_sidebar_fetched";
export const CHAT_HISTORY_FETCHED      = "chat_history_fetched";
export const CHAT_MESSAGE_SENT         = "chat_message_sent";
export const CHAT_MESSAGE_SEND_FAILED  = "chat_message_send_failed";
export const CHAT_MESSAGE_PUBLISHED    = "chat_message_published";

// Realtime-gateway events
export const REALTIME_SOCKET_CONNECTED    = "realtime_socket_connected";
export const REALTIME_SOCKET_REJECTED     = "realtime_socket_rejected";
export const REALTIME_SOCKET_DISCONNECTED = "realtime_socket_disconnected";
export const REALTIME_PRESENCE_UPDATED    = "realtime_presence_updated";
export const REALTIME_MESSAGE_DELIVERED   = "realtime_message_delivered";

// Media-service events
export const MEDIA_SIGNATURE_ISSUED    = "media_signature_issued";
export const MEDIA_UPLOAD_FAILED       = "media_upload_failed";

// Common events
export const SERVER_STARTED            = "server_started";
export const DB_CONNECTED              = "db_connected";
export const DB_CONNECTION_FAILED      = "db_connection_failed";
