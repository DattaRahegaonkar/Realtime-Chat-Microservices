import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import { generateToken } from "../utils/generateToken.js";
import logger from "../config/logger.js";
import {
  authSignupSucceeded,
  authSignupFailed,
  authLoginSucceeded,
  authLoginFailed,
  dbOperationDuration,
} from "../config/metrics.js";
import {
  validateSignup,
  validateLogin,
} from "../../../../packages/shared/validators/user.validator.js";
import { toPublicUser } from "../../../../packages/shared/contracts/user.contract.js";
import {
  AUTH_SIGNUP_SUCCEEDED,
  AUTH_SIGNUP_FAILED,
  AUTH_LOGIN_SUCCEEDED,
  AUTH_LOGIN_FAILED,
  AUTH_LOGOUT_SUCCEEDED,
  AUTH_PROFILE_UPDATED,
  AUTH_CHECK_SUCCEEDED,
  CHAT_SIDEBAR_FETCHED,
} from "../../../../packages/shared/constants/events.js";
import {
  REASON_EMAIL_ALREADY_EXISTS,
  REASON_USER_NOT_FOUND,
  REASON_INCORRECT_PASSWORD,
  REASON_PROFILE_PIC_REQUIRED,
} from "../../../../packages/shared/constants/errors.js";

// ── Signup ────────────────────────────────────────────────────────────────────
export const signup = async (req, res) => {
  const { fullName, email, password } = req.body;
  try {
    const validationError = validateSignup({ fullName, email, password });
    if (validationError) {
      authSignupFailed.inc({ reason: validationError.reason });
      logger.warn("Signup failed — validation", {
        event: AUTH_SIGNUP_FAILED,
        reason: validationError.reason,
        ip: req.ip,
      });
      return res.status(400).json({
        message: validationError.message,
        reason: validationError.reason,
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      authSignupFailed.inc({ reason: REASON_EMAIL_ALREADY_EXISTS });
      logger.warn("Signup failed — email exists", {
        event: AUTH_SIGNUP_FAILED,
        reason: REASON_EMAIL_ALREADY_EXISTS,
        ip: req.ip,
      });
      return res.status(400).json({
        message: "Email already exists",
        reason: REASON_EMAIL_ALREADY_EXISTS,
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({ fullName, email, password: hashedPassword });
    generateToken(newUser._id, res);
    await newUser.save();

    authSignupSucceeded.inc();
    logger.info("Signup succeeded", {
      event: AUTH_SIGNUP_SUCCEEDED,
      userId: newUser._id.toString(),
      ip: req.ip,
    });

    res.status(201).json(toPublicUser(newUser));
  } catch (error) {
    logger.error("Signup error", {
      event: AUTH_SIGNUP_FAILED,
      error: error.message,
      stack: error.stack,
      ip: req.ip,
    });
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── Login ─────────────────────────────────────────────────────────────────────
export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const validationError = validateLogin({ email, password });
    if (validationError) {
      authLoginFailed.inc({ reason: validationError.reason });
      return res.status(400).json({
        message: validationError.message,
        reason: validationError.reason,
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      authLoginFailed.inc({ reason: REASON_USER_NOT_FOUND });
      logger.warn("Login failed — user not found", {
        event: AUTH_LOGIN_FAILED,
        reason: REASON_USER_NOT_FOUND,
        ip: req.ip,
      });
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      authLoginFailed.inc({ reason: REASON_INCORRECT_PASSWORD });
      logger.warn("Login failed — wrong password", {
        event: AUTH_LOGIN_FAILED,
        reason: REASON_INCORRECT_PASSWORD,
        userId: user._id.toString(),
        ip: req.ip,
      });
      return res.status(400).json({ message: "Invalid credentials" });
    }

    authLoginSucceeded.inc();
    generateToken(user._id, res);

    logger.info("Login succeeded", {
      event: AUTH_LOGIN_SUCCEEDED,
      userId: user._id.toString(),
      ip: req.ip,
    });

    res.status(200).json(toPublicUser(user));
  } catch (error) {
    logger.error("Login error", {
      event: AUTH_LOGIN_FAILED,
      error: error.message,
      stack: error.stack,
      ip: req.ip,
    });
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── Logout ────────────────────────────────────────────────────────────────────
export const logout = (req, res) => {
  try {
    res.cookie("jwt", "", { maxAge: 0 });
    logger.info("Logout succeeded", {
      event: AUTH_LOGOUT_SUCCEEDED,
      userId: req.user?._id?.toString(),
      ip: req.ip,
    });
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    logger.error("Logout error", {
      event: AUTH_LOGOUT_SUCCEEDED,
      error: error.message,
      ip: req.ip,
    });
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── Update profile ────────────────────────────────────────────────────────────
// Phase 2: receives a Cloudinary URL from the frontend (after direct upload).
// No Cloudinary credentials needed here.
export const updateProfile = async (req, res) => {
  try {
    const { profilePic } = req.body;
    const userId = req.user._id;

    if (!profilePic) {
      logger.warn("Profile update failed — no image URL", {
        event: AUTH_PROFILE_UPDATED,
        reason: REASON_PROFILE_PIC_REQUIRED,
        userId: userId.toString(),
        ip: req.ip,
      });
      return res.status(400).json({
        message: "profilePic URL is required",
        reason: REASON_PROFILE_PIC_REQUIRED,
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { profilePic },
      { new: true },
    );

    logger.info("Profile updated", {
      event: AUTH_PROFILE_UPDATED,
      userId: updatedUser._id.toString(),
      ip: req.ip,
    });

    res.status(200).json(toPublicUser(updatedUser));
  } catch (error) {
    logger.error("Profile update error", {
      event: AUTH_PROFILE_UPDATED,
      error: error.message,
      stack: error.stack,
      ip: req.ip,
    });
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── Check auth ────────────────────────────────────────────────────────────────
export const checkAuth = (req, res) => {
  try {
    logger.info("Auth check succeeded", {
      event: AUTH_CHECK_SUCCEEDED,
      userId: req.user?._id?.toString(),
      ip: req.ip,
    });
    res.status(200).json(toPublicUser(req.user));
  } catch (error) {
    logger.error("Auth check error", {
      event: AUTH_CHECK_SUCCEEDED,
      error: error.message,
      ip: req.ip,
    });
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── Users for sidebar (temporary — moves to gateway forward in Phase 3) ───────
export const getUsersForSidebar = async (req, res) => {
  const start = Date.now();
  try {
    const loggedInUserId = req.user._id;
    const users = await User.find({ _id: { $ne: loggedInUserId } }).select(
      "-password",
    );

    dbOperationDuration.observe(
      { operation: "getUsersForSidebar" },
      (Date.now() - start) / 1000,
    );

    logger.info("Sidebar users fetched", {
      event: CHAT_SIDEBAR_FETCHED,
      userId: loggedInUserId.toString(),
      count: users.length,
    });

    res.status(200).json(users.map(toPublicUser));
  } catch (error) {
    logger.error("Sidebar fetch error", {
      event: CHAT_SIDEBAR_FETCHED,
      error: error.message,
      stack: error.stack,
      userId: req.user?._id?.toString(),
    });
    res.status(500).json({ error: "Internal server error" });
  }
};
