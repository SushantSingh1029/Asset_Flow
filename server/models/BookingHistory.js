const mongoose = require('mongoose');

const bookingHistorySchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
    index: true
  },
  action: {
    type: String,
    required: true
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  previousState: {
    type: String
  },
  currentState: {
    type: String,
    required: true
  },
  remarks: {
    type: String
  }
}, {
  timestamps: true
});

const BookingHistory = mongoose.model('BookingHistory', bookingHistorySchema);
module.exports = BookingHistory;
