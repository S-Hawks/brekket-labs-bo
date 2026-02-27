const express = require("express");
const {
  getUsers,
  postUsers,
  updateUsers,
  deleteUser,
  updateUserStatus,
} = require("../controllers/userController");
const {
  verifyToken,
  isAdmin,
  isSuperAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Protected routes
router.get("/users", verifyToken, isAdmin, getUsers);
router.post("/users", postUsers);
router.put("/users/:id", verifyToken, isAdmin, updateUsers);
router.patch("/users/:id/status", verifyToken, isSuperAdmin, updateUserStatus);
router.delete("/users/:id", verifyToken, isSuperAdmin, deleteUser);

module.exports = router;
