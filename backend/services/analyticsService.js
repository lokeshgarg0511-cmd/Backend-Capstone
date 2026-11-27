const mongoose = require('mongoose');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const User = require('../models/User');

/**
 * Public Platform Statistics for Homepage (real MongoDB counts)
 */
const getPublicPlatformStats = async () => {
  const [totalEvents, totalBookingsResult, totalLocationsResult, happyAttendeesResult] = await Promise.all([
    Event.countDocuments({ status: 'published' }),
    Booking.aggregate([
      { $match: { bookingStatus: 'confirmed' } },
      { $group: { _id: null, totalTickets: { $sum: '$numberOfTickets' } } }
    ]),
    Event.distinct('location', { status: 'published' }),
    Booking.distinct('attendee', { bookingStatus: 'confirmed' })
  ]);

  const totalTicketsBooked = totalBookingsResult.length > 0 ? totalBookingsResult[0].totalTickets : 0;
  const happyAttendees = happyAttendeesResult.length;
  const citiesCovered = totalLocationsResult.length;

  return {
    totalEvents,
    totalTicketsBooked,
    happyAttendees,
    citiesCovered
  };
};

/**
 * Organiser Dashboard Analytics
 */
const getOrganiserAnalytics = async (organiserId) => {
  const orgObjId = new mongoose.Types.ObjectId(organiserId);

  // 1. Fetch all events created by this organiser
  const events = await Event.find({ organiser: orgObjId }).sort({ date: 1 });
  const eventIds = events.map((e) => e._id);

  // 2. Aggregate confirmed bookings for this organiser's events
  const bookingAgg = await Booking.aggregate([
    {
      $match: {
        event: { $in: eventIds },
        bookingStatus: 'confirmed'
      }
    },
    {
      $group: {
        _id: '$event',
        ticketsSold: { $sum: '$numberOfTickets' },
        revenue: { $sum: '$totalAmount' },
        bookingCount: { $sum: 1 }
      }
    }
  ]);

  const bookingMap = {};
  let totalRevenue = 0;
  let totalTicketsSold = 0;

  bookingAgg.forEach((item) => {
    bookingMap[item._id.toString()] = item;
    totalRevenue += item.revenue;
    totalTicketsSold += item.ticketsSold;
  });

  // Calculate total available seats
  let totalCapacity = 0;
  let totalAvailableSeats = 0;

  const eventBreakdown = events.map((event) => {
    let catCapacity = 0;
    let catAvailable = 0;
    event.ticketCategories.forEach((cat) => {
      catCapacity += cat.totalCapacity;
      catAvailable += cat.availableSeats;
    });

    totalCapacity += catCapacity;
    totalAvailableSeats += catAvailable;

    const bInfo = bookingMap[event._id.toString()] || { ticketsSold: 0, revenue: 0, bookingCount: 0 };

    return {
      eventId: event._id,
      title: event.title,
      category: event.category,
      date: event.date,
      location: event.location,
      status: event.status,
      totalCapacity: catCapacity,
      availableSeats: catAvailable,
      ticketsSold: bInfo.ticketsSold,
      revenue: bInfo.revenue,
      bookingCount: bInfo.bookingCount
    };
  });

  // Category performance
  const categoryPerformance = {};
  events.forEach((ev) => {
    const bInfo = bookingMap[ev._id.toString()] || { revenue: 0, ticketsSold: 0 };
    if (!categoryPerformance[ev.category]) {
      categoryPerformance[ev.category] = { category: ev.category, revenue: 0, ticketsSold: 0, eventCount: 0 };
    }
    categoryPerformance[ev.category].revenue += bInfo.revenue;
    categoryPerformance[ev.category].ticketsSold += bInfo.ticketsSold;
    categoryPerformance[ev.category].eventCount += 1;
  });

  return {
    totalEvents: events.length,
    totalTicketsSold,
    totalAvailableSeats,
    totalCapacity,
    totalRevenue,
    events: eventBreakdown,
    categoryPerformance: Object.values(categoryPerformance)
  };
};

/**
 * Admin Dashboard Analytics
 */
const getAdminAnalytics = async () => {
  const [
    totalUsers,
    totalOrganisers,
    totalAttendees,
    totalEvents,
    eventsByStatus,
    bookingStats,
    recentBookings,
    recentEvents
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'organiser' }),
    User.countDocuments({ role: 'attendee' }),
    Event.countDocuments(),
    Event.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Booking.aggregate([
      {
        $group: {
          _id: '$bookingStatus',
          totalAmount: { $sum: '$totalAmount' },
          totalTickets: { $sum: '$numberOfTickets' },
          count: { $sum: 1 }
        }
      }
    ]),
    Booking.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('attendee', 'name email')
      .populate('event', 'title venue location'),
    Event.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('organiser', 'name email')
  ]);

  let platformRevenue = 0;
  let totalTicketsSold = 0;
  let totalConfirmedBookings = 0;
  let totalCancelledBookings = 0;

  bookingStats.forEach((stat) => {
    if (stat._id === 'confirmed') {
      platformRevenue = stat.totalAmount;
      totalTicketsSold = stat.totalTickets;
      totalConfirmedBookings = stat.count;
    } else if (stat._id === 'cancelled') {
      totalCancelledBookings = stat.count;
    }
  });

  return {
    totalUsers,
    totalOrganisers,
    totalAttendees,
    totalEvents,
    eventsByStatus: eventsByStatus.reduce((acc, curr) => ({ ...acc, [curr._id]: curr.count }), {}),
    platformRevenue,
    totalTicketsSold,
    totalBookings: totalConfirmedBookings + totalCancelledBookings,
    totalConfirmedBookings,
    totalCancelledBookings,
    recentBookings,
    recentEvents
  };
};

module.exports = {
  getPublicPlatformStats,
  getOrganiserAnalytics,
  getAdminAnalytics
};
