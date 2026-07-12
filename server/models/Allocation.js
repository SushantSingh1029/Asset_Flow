const mongoose = require('mongoose');
const allocationStatuses = require('../constants/allocationStatus');

const allocationSchema = new mongoose.Schema(
  {
    asset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
      required: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    allocatedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    departmentApprover: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    managerApprover: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    allocationDate: {
      type: Date,
    },
    expectedReturnDate: {
      type: Date,
    },
    returnDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: Object.values(allocationStatuses),
      default: allocationStatuses.REQUESTED,
    },
    notes: {
      type: String,
      trim: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
    returnNotes: {
      type: String,
      trim: true,
    }
  },
  {
    timestamps: true,
  }
);

allocationSchema.index({ asset: 1 });
allocationSchema.index({ allocatedTo: 1 });
allocationSchema.index({ requestedBy: 1 });
allocationSchema.index({ status: 1 });

module.exports = mongoose.model('Allocation', allocationSchema);
