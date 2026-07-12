const mongoose = require('mongoose');
const AUDIT_STATUS = require('../constants/auditStatus');

const auditAssignmentSchema = new mongoose.Schema({
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AuditCampaign',
    required: true,
    index: true
  },
  auditor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  assignedDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: Object.values(AUDIT_STATUS),
    default: AUDIT_STATUS.ASSIGNED
  },
  completedDate: {
    type: Date
  }
}, {
  timestamps: true
});

const AuditAssignment = mongoose.model('AuditAssignment', auditAssignmentSchema);
module.exports = AuditAssignment;
