const express = require("express");

const router = express.Router();

const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} = require("../controllers/event.controller");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");

// ================================
// PUBLIC / AUTHENTICATED
// ================================

// Get all events
router.get(
  "/",
  authenticate,
  getAllEvents
);

// Get single event
router.get(
  "/:id",
  authenticate,
  getEventById
);

// ================================
// ORGANIZER ONLY
// ================================

// Create event
router.post(
  "/",
  authenticate,
  authorize("organizer"),
  createEvent
);

// Update event
router.patch(
  "/:id",
  authenticate,
  authorize("organizer"),
  updateEvent
);

// Delete event
router.delete(
  "/:id",
  authenticate,
  authorize("organizer"),
  deleteEvent
);

module.exports = router;