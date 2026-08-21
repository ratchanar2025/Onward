const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Event name is required."],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    date: {
      type: Date,
      required: [true, "Event date is required."],
    },

    venue: {
      type: String,
      required: [true, "Event venue is required."],
      trim: true,
      maxlength: 200,
    },

    capacity: {
      type: Number,
      required: [true, "Event capacity is required."],
      min: [1, "Capacity must be at least 1."],
    },

    registeredCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    checkedInCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["draft", "published", "cancelled", "completed"],
      default: "draft",
    },

    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ date: 1 });
eventSchema.index({ status: 1 });

module.exports = mongoose.model("Event", eventSchema);