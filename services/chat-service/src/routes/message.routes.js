import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { getMessages, sendMessage } from "../controllers/message.controller.js";

const router = express.Router();

// NOTE: /users is NOT here — the sidebar users endpoint lives in auth-service.
// The gateway forwards /api/messages/users → auth-service /api/auth/users.

router.get("/:id", protectRoute, getMessages);
router.post("/send/:id", protectRoute, sendMessage);

export default router;
