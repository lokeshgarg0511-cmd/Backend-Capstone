const {
  getPublicPlatformStats,
  getOrganiserAnalytics,
  getAdminAnalytics
} = require('../services/analyticsService');

/**
 * Public statistics for homepage (all from live MongoDB data)
 */
const getPublicStats = async (req, res, next) => {
  try {
    const stats = await getPublicPlatformStats();
    res.status(200).json({
      success: true,
      stats
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Organiser analytics overview
 */
const getOrganiserStats = async (req, res, next) => {
  try {
    const analytics = await getOrganiserAnalytics(req.user._id);
    res.status(200).json({
      success: true,
      analytics
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin platform-wide analytics
 */
const getAdminStats = async (req, res, next) => {
  try {
    const analytics = await getAdminAnalytics();
    res.status(200).json({
      success: true,
      analytics
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicStats,
  getOrganiserStats,
  getAdminStats
};
