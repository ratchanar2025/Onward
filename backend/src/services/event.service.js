const Event = require("../models/Event");

const createEvent = async (eventData, organizerId) => {
  const event = await Event.create({
    ...eventData,
    organizer: organizerId,
  });

  return event;
};

const getAllEvents = async () => {
  return Event.find()
    .populate("organizer", "name email")
    .sort({ date: 1 });
};

const getEventById = async (eventId) => {
  const event = await Event.findById(eventId).populate(
    "organizer",
    "name email"
  );

  if (!event) {
    const error = new Error("Event not found.");
    error.statusCode = 404;
    throw error;
  }

  return event;
};

const updateEvent = async (
  eventId,
  organizerId,
  updateData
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

  const allowedFields = [
    "name",
    "description",
    "date",
    "venue",
    "capacity",
    "status",
  ];

  allowedFields.forEach((field) => {
    if (updateData[field] !== undefined) {
      event[field] = updateData[field];
    }
  });

  if (event.capacity < event.registeredCount) {
    const error = new Error(
      "Capacity cannot be lower than the current registration count."
    );
    error.statusCode = 400;
    throw error;
  }

  await event.save();

  return event;
};

const deleteEvent = async (eventId, organizerId) => {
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

  if (event.registeredCount > 0) {
    const error = new Error(
      "Events with registrations cannot be deleted."
    );
    error.statusCode = 400;
    throw error;
  }

  await event.deleteOne();

  return true;
};

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};