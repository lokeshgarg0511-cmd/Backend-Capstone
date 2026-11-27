const express = require('express');
const router = express.Router();
const {
  makeBooking,
  getMyBookings,
  getBookingById,
  getBookingByCode,
  cancelBookingController,
  getEventBookings,
  getAllBookings
} = require('../controllers/bookingController');
const { authenticate, authorize } = require('../middleware/auth');

// Create a new booking reservation
router.post('/', authenticate, makeBooking);

// Attendee's bookings
router.get('/my-bookings', authenticate, getMyBookings);

// Booking verification by code
router.get('/code/:bookingCode', authenticate, getBookingByCode);

// Organiser event bookings management
router.get('/event/:eventId', authenticate, authorize('organiser', 'admin'), getEventBookings);

// Admin all bookings listing
router.get('/', authenticate, authorize('admin'), getAllBookings);

// Get single booking by ID
router.get('/:id', authenticate, getBookingById);

// Cancel an existing booking
router.patch('/:id/cancel', authenticate, cancelBookingController);

module.exports = router;
