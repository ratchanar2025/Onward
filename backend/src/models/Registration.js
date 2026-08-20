const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },

    attendeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Server-side secret used to validate the QR.
    // Store a hashed version rather than the raw token.
    qrSecretHash: {
      type: String,
      required: true,
    },

    // Changes whenever a new QR token is generated.
    qrVersion: {
      type: Number,
      default: 1,
      min: 1,
    },

    // Expiry time of the currently active QR token.
    qrExpiresAt: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["registered", "checked_in", "cancelled"],
      default: "registered",
      index: true,
    },

    checkedInAt: {
      type: Date,
      default: null,
    },

    checkedInBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    checkInDeviceId: {
      type: String,
      default: null,
      maxlength: 100,
    },
  },
  {
    timestamps: true,
  }
);

/*
 * IMPORTANT:
 * An attendee can register only once for a particular event.
 *
 * This is enforced at the DATABASE level.
 */
registrationSchema.index(
  { eventId: 1, attendeeId: 1 },
  { unique: true }
);

module.exports = mongoose.model("Registration", registrationSchema);