import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import logger from "../config/logger.js";
import { config } from "../config/env.js";
import {
  REASON_NO_TOKEN,
  REASON_INVALID_TOKEN,
  REASON_EXPIRED_TOKEN,
  REASON_USER_NOT_FOUND,
} from "../../../../packages/shared/constants/errors.js";

export const protectRoute = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;

    if (!token) {
      return res.status(401).json({
        message: "Unauthorized - No token provided",
        reason: REASON_NO_TOKEN,
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, config.jwtSecret);
    } catch (err) {
      const isExpired = err.name === "TokenExpiredError";
      const reason = isExpired ? REASON_EXPIRED_TOKEN : REASON_INVALID_TOKEN;

      logger.warn("Token verification failed", {
        event: "auth_check_failed",
        reason,
        ip: req.ip,
      });

      return res.status(401).json({
        message: isExpired ? "Unauthorized - Token expired" : "Unauthorized - Invalid token",
        reason,
      });
    }

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      logger.warn("Token valid but user not found", {
        event: "auth_check_failed",
        reason: REASON_USER_NOT_FOUND,
        userId: decoded.userId,
      });
      return res.status(401).json({
        message: "Unauthorized - User not found",
        reason: REASON_USER_NOT_FOUND,
      });
    }

    req.user = user;
    next();
  } catch (error) {
    logger.error("Unexpected error in protectRoute", {
      event: "auth_check_failed",
      error: error.message,
      stack: error.stack,
    });
    res.status(500).json({ message: "Internal server error" });
  }
};
