import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

/**
 * Sign a JWT and set it as an httpOnly cookie on the response.
 *
 * @param {string} userId
 * @param {import('express').Response} res
 * @returns {string} signed token
 */
export function generateToken(userId, res) {
  const token = jwt.sign({ userId }, config.jwtSecret, { expiresIn: "7d" });

  res.cookie("jwt", token, {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "lax",
    secure: config.cookieSecure,
  });

  return token;
}
