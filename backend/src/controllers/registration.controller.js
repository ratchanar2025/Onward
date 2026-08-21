const registrationService = require("../services/registration.service");

const registerForEvent = async (req, res, next) => {
  try {
    const registration =
      await registrationService.registerForEvent(
        req.params.eventId,
        req.user.userId
      );

    res.status(201).json({
      success: true,
      message: "Successfully registered for the event.",
      registration,
    });
  } catch (error) {
    next(error);
  }
};

const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations =
      await registrationService.getMyRegistrations(
        req.user.userId
      );

    res.status(200).json({
      success: true,
      registrations,
    });
  } catch (error) {
    next(error);
  }
};

const getEventRegistrations = async (req, res, next) => {
  try {
    const registrations =
      await registrationService.getEventRegistrations(
        req.params.eventId,
        req.user.userId
      );

    res.status(200).json({
      success: true,
      registrations,
    });
  } catch (error) {
    next(error);
  }
};

const cancelRegistration = async (req, res, next) => {
  try {
    await registrationService.cancelRegistration(
      req.params.registrationId,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      message: "Registration cancelled successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerForEvent,
  getMyRegistrations,
  getEventRegistrations,
  cancelRegistration,
};