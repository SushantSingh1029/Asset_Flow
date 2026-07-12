const mongoose = require('mongoose');
const allocationStatuses = require('../constants/allocationStatus');

const allocationSchema = new mongoose.Schema(
  {
    asset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
      required: true,
    },
    allocatedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    allocatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    allocationDate: {
      type: Date,
      default: Date.now,
      required: true,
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
      default: allocationStatuses.ACTIVE,
    },
    notes: {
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
allocationSchema.index({ status: 1 });

module.exports = mongoose.model('Allocation', allocationSchema);
