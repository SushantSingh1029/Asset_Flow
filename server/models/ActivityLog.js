const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
    },
    targetModel: {
      type: String,
      required: true,
      enum: ['Asset', 'User', 'Department', 'Allocation', 'Booking', 'Maintenance', 'Audit', 'Category', 'TransferRequest'],
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    details: {
      type: mongoose.Schema.Types.Mixed, // Storing old vs new values
    },
    ipAddress: {
      type: String,
    }
  },
  {
    timestamps: true,
    capped: { size: 52428800, max: 100000 } // 50MB cap or 100k docs to prevent log bloat
  }
);

activityLogSchema.index({ user: 1 });
activityLogSchema.index({ targetModel: 1, targetId: 1 });
activityLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
