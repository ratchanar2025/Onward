const express = require("express");

const router = express.Router();

const {
  registerForEvent,
  getMyRegistrations,
  getEventRegistrations,
  cancelRegistration,
} = require("../controllers/registration.controller");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");

// ========================================
// ATTENDEE ROUTES
// ========================================

// Register for an event
router.post(
  "/event/:eventId",
  authenticate,
  authorize("attendee"),
  registerForEvent
);

// View my registrations
router.get(
  "/my",
  authenticate,
  authorize("attendee"),
  getMyRegistrations
);

// Cancel my registration
router.delete(
  "/:registrationId",
  authenticate,
  authorize("attendee"),
  cancelRegistration
);

// ========================================
// ORGANIZER ROUTES
// ========================================

// View registrations for an event
router.get(
  "/event/:eventId",
  authenticate,
  authorize("organizer"),
  getEventRegistrations
);

module.exports = router;