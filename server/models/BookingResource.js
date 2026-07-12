const mongoose = require('mongoose');

const bookingResourceSchema = new mongoose.Schema({
  resourceId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['MEETING_ROOM', 'CONFERENCE_ROOM', 'PROJECTOR', 'LAPTOP', 'VEHICLE', 'OTHER'],
    default: 'MEETING_ROOM'
  },
  capacity: {
    type: Number,
    default: 1
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: false
  },
  location: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  images: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['ACTIVE', 'MAINTENANCE', 'RETIRED'],
    default: 'ACTIVE'
  },
  amenities: [{
    type: String
  }],
  workingHours: {
    start: { type: String, default: '09:00' }, // HH:mm format
    end: { type: String, default: '18:00' }
  },
  approvalRequired: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for search
bookingResourceSchema.index({ name: 'text', resourceId: 'text', location: 'text' });
bookingResourceSchema.index({ status: 1, type: 1 });

const BookingResource = mongoose.model('BookingResource', bookingResourceSchema);
module.exports = BookingResource;
