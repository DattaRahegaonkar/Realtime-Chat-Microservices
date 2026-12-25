import rateLimit from "express-rate-limit";
import { config } from "../config/env.js";

export const rateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max:      config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { message: "Too many requests — please try again later." },
});
