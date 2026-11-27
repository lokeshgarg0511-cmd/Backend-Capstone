const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { createBooking, cancelBooking } = require('../services/bookingService');

/**
 * Create a new booking reservation
 */
const makeBooking = async (req, res, next) => {
  try {
    const { eventId, ticketCategoryId, numberOfTickets } = req.body;

    if (!eventId || !ticketCategoryId || !numberOfTickets) {
      return res.status(400).json({
        success: false,
        message: 'Please provide eventId, ticketCategoryId, and numberOfTickets'
      });
    }

    const io = req.app.get('io');

    const booking = await createBooking({
      attendeeId: req.user._id,
      eventId,
      ticketCategoryId,
      numberOfTickets: Number(numberOfTickets),
      io
    });

    res.status(201).json({
      success: true,
      message: 'Booking confirmed and ticket reserved successfully in database',
      booking
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all bookings for the currently authenticated attendee
 */
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ attendee: req.user._id })
      .populate('event', 'title poster category date startTime endTime venue location status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get booking by database ID
 */
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('attendee', 'name email')
      .populate('event', 'title poster category date startTime endTime venue location organiser');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking record not found'
      });
    }

    // Authorization check: attendee who booked, event organiser, or admin
    const isOwner = booking.attendee._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isOrganiser = booking.event.organiser.toString() === req.user._id.toString();

    if (!isOwner && !isAdmin && !isOrganiser) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this booking'
      });
    }

    res.status(200).json({
      success: true,
      booking
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Look up booking by unique code (e.g. EVP-A7K92M4X)
 */
const getBookingByCode = async (req, res, next) => {
  try {
    const { bookingCode } = req.params;
    const booking = await Booking.findOne({ bookingCode: bookingCode.toUpperCase() })
      .populate('attendee', 'name email')
      .populate('event', 'title poster category date startTime endTime venue location organiser');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: `No booking found with code ${bookingCode}`
      });
    }

    const isOwner = booking.attendee._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isOrganiser = booking.event.organiser.toString() === req.user._id.toString();

    if (!isOwner && !isAdmin && !isOrganiser) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to inspect this booking'
      });
    }

    res.status(200).json({
      success: true,
      booking
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel a booking and restore seat availability
 */
const cancelBookingController = async (req, res, next) => {
  try {
    const io = req.app.get('io');
    const updatedBooking = await cancelBooking({
      bookingId: req.params.id,
      userId: req.user._id,
      userRole: req.user.role,
      io
    });

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully. Ticket seats have been restored to inventory.',
      booking: updatedBooking
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all bookings for an event (Organiser or Admin)
 */
const getEventBookings = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (req.user.role !== 'admin' && event.organiser.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access bookings for this event'
      });
    }

    const bookings = await Booking.find({ event: req.params.eventId })
      .populate('attendee', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all platform bookings (Admin only)
 */
const getAllBookings = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = {};
    if (status) query.bookingStatus = status;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('attendee', 'name email')
        .populate('event', 'title venue location date')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Booking.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  makeBooking,
  getMyBookings,
  getBookingById,
  getBookingByCode,
  cancelBookingController,
  getEventBookings,
  getAllBookings
};
