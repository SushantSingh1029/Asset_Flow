const mongoose = require('mongoose');
const transferStatuses = require('../constants/transferStatus');

const transferRequestSchema = new mongoose.Schema(
  {
    asset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
      required: true,
    },
    fromUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    toUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(transferStatuses),
      default: transferStatuses.REQUESTED,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    departmentApprover: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    managerApprover: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    transferDate: {
      type: Date,
    },
    rejectionReason: {
      type: String,
      trim: true,
    }
  },
  {
    timestamps: true,
  }
);

transferRequestSchema.index({ asset: 1 });
transferRequestSchema.index({ fromUser: 1 });
transferRequestSchema.index({ toUser: 1 });
transferRequestSchema.index({ status: 1 });

module.exports = mongoose.model('TransferRequest', transferRequestSchema);
