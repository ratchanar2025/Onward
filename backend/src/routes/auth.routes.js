const express = require("express");

const router = express.Router();

const {
  register,
  login,
  getMe,
} = require("../controllers/auth.controller");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");

// ================================
// Public Routes
// ================================

router.post("/register", register);

router.post("/login", login);

// ================================
// Protected Routes
// ================================

router.get("/me", authenticate, getMe);

// ================================
// Temporary Organizer Authorization Test
// ================================

router.get(
  "/organizer-test",
  authenticate,
  authorize("organizer"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Organizer access granted.",
    });
  }
);

router.get("/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Auth routes are working.",
  });
});

module.exports = router;