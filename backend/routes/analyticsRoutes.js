const express = require('express');
const router = express.Router();
const {
  getPublicStats,
  getOrganiserStats,
  getAdminStats
} = require('../controllers/analyticsController');
const { authenticate, authorize } = require('../middleware/auth');

// Public stats for landing page (happy attendees, total tickets, live events, cities)
router.get('/public', getPublicStats);

// Organiser dashboard analytics
router.get('/organiser', authenticate, authorize('organiser', 'admin'), getOrganiserStats);

// Admin platform analytics
router.get('/admin', authenticate, authorize('admin'), getAdminStats);

module.exports = router;
