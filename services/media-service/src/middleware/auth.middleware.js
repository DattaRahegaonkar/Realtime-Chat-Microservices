import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import logger from "../config/logger.js";
import {
  REASON_NO_TOKEN,
  REASON_INVALID_TOKEN,
  REASON_EXPIRED_TOKEN,
} from "../../../../packages/shared/constants/errors.js";

/**
 * Verify the JWT cookie. Media-service does not read users from any DB —
 * it just confirms the caller is authenticated before issuing a signature.
 */
export const protectRoute = (req, res, next) => {
  try {
    const token = req.cookies?.jwt;

    if (!token) {
      return res.status(401).json({ message: "Unauthorized - No token provided", reason: REASON_NO_TOKEN });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, config.jwtSecret);
    } catch (err) {
      const isExpired = err.name === "TokenExpiredError";
      const reason = isExpired ? REASON_EXPIRED_TOKEN : REASON_INVALID_TOKEN;
      logger.warn("Token verification failed", { event: "auth_check_failed", reason, ip: req.ip });
      return res.status(401).json({
        message: isExpired ? "Unauthorized - Token expired" : "Unauthorized - Invalid token",
        reason,
      });
    }

    req.userId = decoded.userId;
    next();
  } catch (error) {
    logger.error("Unexpected error in media protectRoute", { error: error.message });
    res.status(500).json({ message: "Internal server error" });
  }
};
