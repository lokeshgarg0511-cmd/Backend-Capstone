const Event = require('../models/Event');
const Booking = require('../models/Booking');

/**
 * Safe Deletion Policy for Events:
 * If bookings exist for this event, do NOT hard-delete to preserve booking history and revenue.
 * Instead, change status to 'cancelled' or 'archived'.
 * If no bookings exist, permanently delete the document.
 */
const deleteEventSafely = async (eventId, requestingUser) => {
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  // Ownership verification
  if (requestingUser.role !== 'admin' && event.organiser.toString() !== requestingUser._id.toString()) {
    const error = new Error('You are not authorized to delete this event');
    error.statusCode = 403;
    throw error;
  }

  // Check if any bookings exist
  const bookingCount = await Booking.countDocuments({ event: eventId });

  if (bookingCount > 0) {
    // Preserve history: mark status as cancelled and zero out available seats
    event.status = 'cancelled';
    event.ticketCategories.forEach((cat) => {
      cat.availableSeats = 0;
    });
    await event.save();

    return {
      hardDeleted: false,
      status: 'cancelled',
      message: `Event has ${bookingCount} existing booking(s). It has been safely cancelled to preserve attendee history and revenue records.`,
      event
    };
  } else {
    // No bookings exist: safe to permanently delete from MongoDB
    await Event.findByIdAndDelete(eventId);
    return {
      hardDeleted: true,
      message: 'Event had no bookings and has been permanently deleted from the database.',
      eventId
    };
  }
};

module.exports = {
  deleteEventSafely
};
