import express from "express";
import { getUploadSignature } from "../controllers/media.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

// POST /api/media/sign — authenticated, returns Cloudinary upload signature
router.post("/sign", protectRoute, getUploadSignature);

export default router;
