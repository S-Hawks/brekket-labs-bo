const express = require("express");
const {
  register,
  login,
  getCurrentUser,
  refreshToken,
} = require("../controllers/authController");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.post("/auth/register", register);
router.post("/auth/login", login);

// Protected routes
router.get("/auth/me", verifyToken, getCurrentUser);
router.post("/auth/refresh", verifyToken, refreshToken);

module.exports = router;
