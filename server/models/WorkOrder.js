const mongoose = require('mongoose');
const MAINTENANCE_STATUS = require('../constants/maintenanceStatus');

const sparePartSchema = new mongoose.Schema({
  partName: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  cost: { type: Number, required: true, min: 0 },
  supplier: { type: String }
});

const workOrderSchema = new mongoose.Schema({
  workOrderNumber: {
    type: String,
    unique: true,
    trim: true,
    uppercase: true
  },
  maintenanceRequest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MaintenanceRequest',
    required: true,
    unique: true,
    index: true
  },
  assignedTechnician: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Technician',
    index: true
  },
  estimatedCost: {
    type: Number,
    default: 0
  },
  actualCost: {
    type: Number,
    default: 0
  },
  estimatedHours: {
    type: Number,
    default: 0
  },
  actualHours: {
    type: Number,
    default: 0
  },
  partsUsed: [sparePartSchema],
  resolutionNotes: {
    type: String
  },
  completionDate: {
    type: Date
  },
  status: {
    type: String,
    enum: Object.values(MAINTENANCE_STATUS),
    default: MAINTENANCE_STATUS.WORK_ORDER_CREATED
  }
}, {
  timestamps: true
});

workOrderSchema.pre('save', async function (next) {
  if (!this.workOrderNumber) {
    const count = await mongoose.model('WorkOrder').countDocuments();
    this.workOrderNumber = `WO-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

const WorkOrder = mongoose.model('WorkOrder', workOrderSchema);
module.exports = WorkOrder;
