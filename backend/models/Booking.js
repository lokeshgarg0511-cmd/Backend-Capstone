const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: [true, 'Booking code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      index: true
    },
    attendee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Attendee reference is required'],
      index: true
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event reference is required'],
      index: true
    },
    ticketCategoryId: {
      type: String,
      required: [true, 'Ticket category ID is required']
    },
    ticketCategoryName: {
      type: String,
      required: [true, 'Ticket category name is required']
    },
    numberOfTickets: {
      type: Number,
      required: [true, 'Number of tickets is required'],
      min: [1, 'Must book at least 1 ticket'],
      max: [10, 'Maximum 10 tickets per booking']
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative']
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative']
    },
    bookingStatus: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
      index: true
    },
    bookingDate: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: true
  }
);

bookingSchema.index({ attendee: 1, bookingStatus: 1 });
bookingSchema.index({ event: 1, bookingStatus: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
