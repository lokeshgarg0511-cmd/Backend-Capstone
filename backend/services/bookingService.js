const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { generateBookingCode } = require('../utils/cryptoUtils');
const { emitSeatAvailabilityUpdate } = require('../sockets');

/**
 * Atomic ticket booking creation with race-condition prevention
 */
const createBooking = async ({ attendeeId, eventId, ticketCategoryId, numberOfTickets, io }) => {
  if (!numberOfTickets || numberOfTickets < 1) {
    throw new Error('Number of tickets must be at least 1');
  }

  // 1. Fetch event and verify it exists and is published
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  if (event.status !== 'published') {
    const error = new Error(`Cannot book tickets for an event with status '${event.status}'`);
    error.statusCode = 400;
    throw error;
  }

  const category = event.ticketCategories.find((cat) => cat.categoryId === ticketCategoryId);
  if (!category) {
    const error = new Error(`Ticket category '${ticketCategoryId}' does not exist for this event`);
    error.statusCode = 404;
    throw error;
  }

  // 2. Perform atomic conditional update on MongoDB to reserve seats
  // This guarantees no overbooking even under high concurrent load
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      status: 'published',
      'ticketCategories.categoryId': ticketCategoryId,
      'ticketCategories.availableSeats': { $gte: numberOfTickets }
    },
    {
      $inc: {
        'ticketCategories.$.availableSeats': -numberOfTickets,
        'ticketCategories.$.soldTickets': numberOfTickets
      }
    },
    { new: true }
  );

  if (!updatedEvent) {
    const error = new Error('Selected ticket category does not have enough available seats');
    error.statusCode = 400;
    throw error;
  }

  // 3. Compute price on backend (never trust frontend price)
  const unitPrice = category.price;
  const totalAmount = unitPrice * numberOfTickets;

  // 4. Generate unique booking code
  let bookingCode;
  let codeIsUnique = false;
  let attempts = 0;
  while (!codeIsUnique && attempts < 5) {
    bookingCode = generateBookingCode();
    const existing = await Booking.findOne({ bookingCode });
    if (!existing) {
      codeIsUnique = true;
    }
    attempts++;
  }

  // 5. Create booking record in MongoDB
  try {
    const booking = await Booking.create({
      bookingCode,
      attendee: attendeeId,
      event: eventId,
      ticketCategoryId,
      ticketCategoryName: category.name,
      numberOfTickets,
      unitPrice,
      totalAmount,
      bookingStatus: 'confirmed',
      bookingDate: new Date()
    });

    // 6. Broadcast real-time seat update via Socket.IO
    if (io) {
      emitSeatAvailabilityUpdate(io, eventId, updatedEvent.ticketCategories);
    }

    const populatedBooking = await Booking.findById(booking._id)
      .populate('attendee', 'name email')
      .populate('event', 'title poster date startTime endTime venue location category');

    return populatedBooking;
  } catch (err) {
    // Rollback reserved seats if booking document creation fails
    await Event.findOneAndUpdate(
      {
        _id: eventId,
        'ticketCategories.categoryId': ticketCategoryId
      },
      {
        $inc: {
          'ticketCategories.$.availableSeats': numberOfTickets,
          'ticketCategories.$.soldTickets': -numberOfTickets
        }
      }
    );
    throw err;
  }
};

/**
 * Cancel an existing booking and restore seat availability atomically
 */
const cancelBooking = async ({ bookingId, userId, userRole, io }) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  // Ownership verification: only the booking owner or admin can cancel
  if (userRole !== 'admin' && booking.attendee.toString() !== userId.toString()) {
    const error = new Error('You do not have permission to cancel this booking');
    error.statusCode = 403;
    throw error;
  }

  if (booking.bookingStatus === 'cancelled') {
    const error = new Error('This booking is already cancelled');
    error.statusCode = 400;
    throw error;
  }

  // 1. Update booking status atomically (prevent double-cancellation)
  const updatedBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      bookingStatus: 'confirmed'
    },
    {
      bookingStatus: 'cancelled'
    },
    { new: true }
  )
    .populate('attendee', 'name email')
    .populate('event', 'title poster date startTime endTime venue location');

  if (!updatedBooking) {
    const error = new Error('Booking could not be cancelled or was already cancelled');
    error.statusCode = 400;
    throw error;
  }

  // 2. Restore available seats atomically in MongoDB
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: booking.event,
      'ticketCategories.categoryId': booking.ticketCategoryId
    },
    {
      $inc: {
        'ticketCategories.$.availableSeats': booking.numberOfTickets,
        'ticketCategories.$.soldTickets': -booking.numberOfTickets
      }
    },
    { new: true }
  );

  // 3. Broadcast real-time seat update via Socket.IO
  if (io && updatedEvent) {
    emitSeatAvailabilityUpdate(io, booking.event.toString(), updatedEvent.ticketCategories);
  }

  return updatedBooking;
};

module.exports = {
  createBooking,
  cancelBooking
};
