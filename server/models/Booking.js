const mongoose = require('mongoose');
const BOOKING_STATUS = require('../constants/bookingStatus');

const bookingSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  resource: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BookingResource',
    required: true,
    index: true
  },
  bookedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  purpose: {
    type: String,
    required: true,
    trim: true
  },
  startTime: {
    type: Date,
    required: true,
    index: true
  },
  endTime: {
    type: Date,
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: Object.values(BOOKING_STATUS),
    default: BOOKING_STATUS.REQUESTED,
    index: true
  },
  approvalLevel: {
    type: Number,
    default: 1
  },
  approver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  rejectionReason: {
    type: String
  },
  remarks: {
    type: String
  }
}, {
  timestamps: true
});

// Pre-save to generate bookingId if not present
bookingSchema.pre('validate', async function (next) {
  if (!this.bookingId) {
    const count = await mongoose.model('Booking').countDocuments();
    this.bookingId = `BKG-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

const Booking = mongoose.model('Booking', bookingSchema);
module.exports = Booking;
