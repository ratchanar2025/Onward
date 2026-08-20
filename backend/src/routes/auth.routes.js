const express = require("express");

const {
  register,
  login,
  getMe,
} = require("../controllers/auth.controller");

const authenticate = require("../middleware/authenticate");

const router = express.Router();

/*
 * POST /api/auth/register
 *
 * Create a new attendee/organizer account.
 */
router.post("/register", register);

/*
 * POST /api/auth/login
 *
 * Authenticate an existing user.
 */
router.post("/login", login);

/*
 * GET /api/auth/me
 *
 * Get the currently authenticated user.
 *
 * authenticate middleware runs BEFORE getMe.
 */
router.get("/me", authenticate, getMe);

module.exports = router;