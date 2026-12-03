
const express = require("express");

const {
  register,
  login,
  getMe,
  updateProfile,
  logout,
} = require("../controllers/authController");

const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected routes
router.get("/me", authenticateToken, getMe);
router.put("/profile", authenticateToken, updateProfile);
router.post("/logout", authenticateToken, logout);

module.exports = router;
