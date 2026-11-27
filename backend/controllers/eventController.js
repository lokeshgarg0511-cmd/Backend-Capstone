const Event = require('../models/Event');
const { deleteEventSafely } = require('../services/eventService');
const { emitSeatAvailabilityUpdate } = require('../sockets');

/**
 * Get all events with comprehensive filtering, search, sorting and pagination
 */
const getEvents = async (req, res, next) => {
  try {
    const {
      search,
      category,
      location,
      startDate,
      endDate,
      minPrice,
      maxPrice,
      sort = 'date-asc',
      page = 1,
      limit = 12,
      status
    } = req.query;

    const query = {};

    // For public requests, only return published events
    if (status && (req.user?.role === 'admin' || req.user?.role === 'organiser')) {
      query.status = status;
    } else {
      query.status = 'published';
    }

    // Search query across title, description, and venue
    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { venue: searchRegex },
        { location: searchRegex }
      ];
    }

    // Category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Location filter
    if (location && location !== 'All') {
      query.location = new RegExp(`^${location.trim()}$`, 'i');
    }

    // Date filtering
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        query.date.$lte = new Date(endDate);
      }
    }

    // Price filtering across ticket categories
    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter = {};
      if (minPrice !== undefined && minPrice !== '') {
        priceFilter.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        priceFilter.$lte = Number(maxPrice);
      }
      query['ticketCategories.price'] = priceFilter;
    }

    // Sorting
    let sortOptions = { date: 1 };
    if (sort === 'date-desc') {
      sortOptions = { date: -1 };
    } else if (sort === 'price-asc') {
      sortOptions = { 'ticketCategories.price': 1 };
    } else if (sort === 'price-desc') {
      sortOptions = { 'ticketCategories.price': -1 };
    } else if (sort === 'title-asc') {
      sortOptions = { title: 1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [events, total] = await Promise.all([
      Event.find(query)
        .populate('organiser', 'name email')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum),
      Event.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      totalPages,
      currentPage: pageNum,
      events
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single event by ID
 */
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate('organiser', 'name email');
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // If event is not published, only allow its organiser or admin to view
    if (event.status !== 'published') {
      if (!req.user || (req.user.role !== 'admin' && event.organiser._id.toString() !== req.user._id.toString())) {
        return res.status(404).json({
          success: false,
          message: 'Event is not publicly available'
        });
      }
    }

    res.status(200).json({
      success: true,
      event
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new event (Organiser or Admin)
 */
const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      poster,
      date,
      startTime,
      endTime,
      venue,
      location,
      ticketCategories,
      status = 'published'
    } = req.body;

    // Validate ticket categories
    if (!ticketCategories || !Array.isArray(ticketCategories) || ticketCategories.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one ticket category'
      });
    }

    // Prepare ticket categories with IDs and correct available seats
    const preparedCategories = ticketCategories.map((cat, idx) => {
      const totalCapacity = Number(cat.totalCapacity) || 100;
      return {
        categoryId: cat.categoryId || `CAT-${Date.now()}-${idx + 1}`,
        name: cat.name || 'General Admission',
        price: Number(cat.price) >= 0 ? Number(cat.price) : 0,
        totalCapacity,
        availableSeats: Number(cat.availableSeats) !== undefined ? Number(cat.availableSeats) : totalCapacity,
        soldTickets: Number(cat.soldTickets) || 0
      };
    });

    const event = await Event.create({
      title,
      description,
      category,
      poster: poster || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80',
      organiser: req.user._id,
      date: new Date(date),
      startTime,
      endTime,
      venue,
      location,
      ticketCategories: preparedCategories,
      status
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully and saved to database',
      event
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update event (Organiser of this event or Admin)
 */
const updateEvent = async (req, res, next) => {
  try {
    let event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check ownership
    if (req.user.role !== 'admin' && event.organiser.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this event'
      });
    }

    const {
      title,
      description,
      category,
      poster,
      date,
      startTime,
      endTime,
      venue,
      location,
      ticketCategories,
      status
    } = req.body;

    if (title) event.title = title;
    if (description) event.description = description;
    if (category) event.category = category;
    if (poster) event.poster = poster;
    if (date) event.date = new Date(date);
    if (startTime) event.startTime = startTime;
    if (endTime) event.endTime = endTime;
    if (venue) event.venue = venue;
    if (location) event.location = location;
    if (status) event.status = status;

    // If ticket categories are updated, preserve sold count and calculate available seats
    if (ticketCategories && Array.isArray(ticketCategories)) {
      event.ticketCategories = ticketCategories.map((cat, idx) => {
        const existingCat = event.ticketCategories.find((c) => c.categoryId === cat.categoryId);
        const soldTickets = existingCat ? existingCat.soldTickets : 0;
        const totalCapacity = Number(cat.totalCapacity) || 100;
        const availableSeats = Math.max(0, totalCapacity - soldTickets);

        return {
          categoryId: cat.categoryId || existingCat?.categoryId || `CAT-${Date.now()}-${idx + 1}`,
          name: cat.name,
          price: Number(cat.price),
          totalCapacity,
          availableSeats,
          soldTickets
        };
      });
    }

    await event.save();

    // Broadcast seat availability update if modified
    const io = req.app.get('io');
    if (io) {
      emitSeatAvailabilityUpdate(io, event._id.toString(), event.ticketCategories);
    }

    res.status(200).json({
      success: true,
      message: 'Event updated successfully in database',
      event
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Patch event status (e.g. publish, unpublish)
 */
const updateEventStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['draft', 'published', 'cancelled', 'archived'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Allowed values: draft, published, cancelled, archived'
      });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (req.user.role !== 'admin' && event.organiser.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to modify this event'
      });
    }

    event.status = status;
    await event.save();

    res.status(200).json({
      success: true,
      message: `Event status updated to '${status}' in database`,
      event
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete event with Safe Deletion Policy
 */
const deleteEvent = async (req, res, next) => {
  try {
    const result = await deleteEventSafely(req.params.id, req.user);
    res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all events created by logged-in organiser
 */
const getOrganiserEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ organiser: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  updateEventStatus,
  deleteEvent,
  getOrganiserEvents
};
