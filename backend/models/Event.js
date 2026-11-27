const mongoose = require('mongoose');

const ticketCategorySchema = new mongoose.Schema(
  {
    categoryId: {
      type: String,
      required: [true, 'Ticket category ID is required'],
      trim: true
    },
    name: {
      type: String,
      required: [true, 'Ticket category name is required'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Price cannot be negative']
    },
    totalCapacity: {
      type: Number,
      required: [true, 'Total capacity is required'],
      min: [1, 'Capacity must be at least 1']
    },
    availableSeats: {
      type: Number,
      required: [true, 'Available seats count is required'],
      min: [0, 'Available seats cannot be negative']
    },
    soldTickets: {
      type: Number,
      default: 0,
      min: [0, 'Sold tickets cannot be negative']
    }
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      enum: {
        values: [
          'Music',
          'Technology',
          'Business',
          'Education',
          'Workshops',
          'Sports',
          'Comedy',
          'Art',
          'Entertainment',
          'Cultural',
          'Other'
        ],
        message: '{VALUE} is not a supported event category'
      }
    },
    poster: {
      type: String,
      default: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80'
    },
    organiser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Organiser reference is required'],
      index: true
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
      index: true
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required']
    },
    endTime: {
      type: String,
      required: [true, 'End time is required']
    },
    venue: {
      type: String,
      required: [true, 'Venue name is required'],
      trim: true
    },
    location: {
      type: String,
      required: [true, 'Event city or location is required'],
      trim: true,
      index: true
    },
    ticketCategories: {
      type: [ticketCategorySchema],
      validate: {
        validator: function (categories) {
          return Array.isArray(categories) && categories.length > 0;
        },
        message: 'At least one ticket category must be provided'
      }
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'cancelled', 'archived'],
      default: 'published',
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Indexes for text search and queries
eventSchema.index({ title: 'text', description: 'text', venue: 'text' });
eventSchema.index({ category: 1, location: 1, date: 1, status: 1 });

module.exports = mongoose.model('Event', eventSchema);
