const mongoose = require('mongoose');
const auditStatuses = require('../constants/auditStatus');

const auditSchema = new mongoose.Schema(
  {
    auditId: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(auditStatuses),
      default: auditStatuses.PLANNED,
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    completionDate: {
      type: Date,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedAuditors: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      }
    ],
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
    },
    findings: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

auditSchema.index({ auditId: 1 });
auditSchema.index({ status: 1 });
auditSchema.index({ department: 1 });

module.exports = mongoose.model('Audit', auditSchema);
