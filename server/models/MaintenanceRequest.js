const mongoose = require('mongoose');
const MAINTENANCE_STATUS = require('../constants/maintenanceStatus');

const maintenanceRequestSchema = new mongoose.Schema({
  requestId: {
    type: String,
    unique: true,
    trim: true,
    uppercase: true
  },
  asset: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Asset',
    required: true,
    index: true
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  issueTitle: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM'
  },
  category: {
    type: String,
    enum: ['HARDWARE', 'SOFTWARE', 'NETWORK', 'PREVENTATIVE', 'OTHER'],
    default: 'HARDWARE'
  },
  photos: [{
    type: String
  }],
  status: {
    type: String,
    enum: Object.values(MAINTENANCE_STATUS),
    default: MAINTENANCE_STATUS.REQUESTED,
    index: true
  }
}, {
  timestamps: true
});

maintenanceRequestSchema.pre('save', async function (next) {
  if (!this.requestId) {
    const count = await mongoose.model('MaintenanceRequest').countDocuments();
    this.requestId = `MRQ-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

const MaintenanceRequest = mongoose.model('MaintenanceRequest', maintenanceRequestSchema);
module.exports = MaintenanceRequest;
