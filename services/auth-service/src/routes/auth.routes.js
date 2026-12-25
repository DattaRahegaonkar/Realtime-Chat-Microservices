import express from "express";
import {
  signup,
  login,
  logout,
  updateProfile,
  checkAuth,
  getUsersForSidebar,
} from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

router.put("/update-profile", protectRoute, updateProfile);
router.get("/check", protectRoute, checkAuth);

// User directory — used by the monolith during Phases 1–3 for the sidebar.
// In Phase 3 this becomes the permanent /api/messages/users forwarding target.
router.get("/users", protectRoute, getUsersForSidebar);

export default router;
