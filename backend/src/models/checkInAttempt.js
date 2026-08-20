const mongoose = require("mongoose");

const checkInAttemptSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },

    registrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Registration",
      required: true,
      index: true,
    },

    deviceId: {
      type: String,
      required: true,
      maxlength: 100,
    },

    source: {
      type: String,
      enum: ["online", "offline_sync"],
      required: true,
    },

    scannedAt: {
      type: Date,
      required: true,
    },

    receivedAt: {
      type: Date,
      default: null,
    },

    processedAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "success",
        "duplicate",
        "expired",
        "invalid",
        "conflict",
      ],
      required: true,
    },

    serverCheckInId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Registration",
      default: null,
    },

    failureReason: {
      type: String,
      default: null,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "CheckInAttempt",
  checkInAttemptSchema
);