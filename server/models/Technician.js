const mongoose = require('mongoose');

const technicianSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  employeeReference: {
    type: String,
    required: true,
    trim: true
  },
  skills: [{
    type: String
  }],
  availability: {
    type: String,
    enum: ['AVAILABLE', 'BUSY', 'OFF_DUTY'],
    default: 'AVAILABLE'
  },
  currentWorkload: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

const Technician = mongoose.model('Technician', technicianSchema);
module.exports = Technician;
