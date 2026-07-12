const mongoose = require('mongoose');
const maintenanceStatuses = require('../constants/maintenanceStatus');

const maintenanceSchema = new mongoose.Schema(
  {
    asset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(maintenanceStatuses),
      default: maintenanceStatuses.SCHEDULED,
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    completionDate: {
      type: Date,
    },
    cost: {
      type: Number,
      min: 0,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    vendorName: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

maintenanceSchema.index({ asset: 1 });
maintenanceSchema.index({ status: 1 });
maintenanceSchema.index({ assignedTo: 1 });

module.exports = mongoose.model('Maintenance', maintenanceSchema);
