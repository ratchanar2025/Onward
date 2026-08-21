const mongoose = require("mongoose");

const Event = require("../models/Event");
const Registration = require("../models/Registration");

const registerForEvent = async (eventId, attendeeId) => {
  const session = await mongoose.startSession();

  try {
    let registration;

    await session.withTransaction(async () => {
      // Atomically reserve one seat.
      //
      // The condition registeredCount < capacity is checked
      // by MongoDB at the time of the update.
      const event = await Event.findOneAndUpdate(
        {
          _id: eventId,
          status: "published",
          $expr: {
            $lt: ["$registeredCount", "$capacity"],
          },
        },
        {
          $inc: {
            registeredCount: 1,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!event) {
        const error = new Error(
          "Event is full or unavailable for registration."
        );
        error.statusCode = 409;
        throw error;
      }

      try {
        const created = await Registration.create(
          [
            {
              event: eventId,
              attendee: attendeeId,
            },
          ],
          { session }
        );

        registration = created[0];
      } catch (error) {
        // Duplicate registration.
        if (error.code === 11000) {
          const duplicateError = new Error(
            "You are already registered for this event."
          );
          duplicateError.statusCode = 409;
          throw duplicateError;
        }

        throw error;
      }
    });

    return await Registration.findById(registration._id)
      .populate("event", "name date venue capacity")
      .populate("attendee", "name email");
  } finally {
    await session.endSession();
  }
};

const getMyRegistrations = async (attendeeId) => {
  return Registration.find({
    attendee: attendeeId,
    status: "registered",
  })
    .populate(
      "event",
      "name description date venue capacity registeredCount status"
    )
    .sort({ registeredAt: -1 });
};

const getEventRegistrations = async (
  eventId,
  organizerId
) => {
  const event = await Event.findOne({
    _id: eventId,
    organizer: organizerId,
  });

  if (!event) {
    const error = new Error(
      "Event not found or you are not the organizer."
    );
    error.statusCode = 404;
    throw error;
  }

  return Registration.find({
    event: eventId,
    status: "registered",
  })
    .populate("attendee", "name email")
    .sort({ registeredAt: 1 });
};

const cancelRegistration = async (
  registrationId,
  attendeeId
) => {
  const registration =
    await Registration.findOne({
      _id: registrationId,
      attendee: attendeeId,
      status: "registered",
    });

  if (!registration) {
    const error = new Error(
      "Registration not found."
    );
    error.statusCode = 404;
    throw error;
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      registration.status = "cancelled";
      await registration.save({ session });

      await Event.findOneAndUpdate(
        {
          _id: registration.event,
          registeredCount: { $gt: 0 },
        },
        {
          $inc: {
            registeredCount: -1,
          },
        },
        {
          session,
        }
      );
    });

    return registration;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  registerForEvent,
  getMyRegistrations,
  getEventRegistrations,
  cancelRegistration,
};