const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  updateEventStatus,
  deleteEvent,
  getOrganiserEvents
} = require('../controllers/eventController');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

// Public listing with optional authentication for personalized context
router.get('/', optionalAuth, getEvents);

// Organiser's own events
router.get('/organiser/my-events', authenticate, authorize('organiser', 'admin'), getOrganiserEvents);

// Specific event details
router.get('/:id', optionalAuth, getEventById);

// Create, update, toggle status, delete
router.post('/', authenticate, authorize('organiser', 'admin'), createEvent);
router.put('/:id', authenticate, authorize('organiser', 'admin'), updateEvent);
router.patch('/:id/status', authenticate, authorize('organiser', 'admin'), updateEventStatus);
router.delete('/:id', authenticate, authorize('organiser', 'admin'), deleteEvent);

module.exports = router;
