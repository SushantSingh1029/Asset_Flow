const mongoose = require('mongoose');

const auditHistorySchema = new mongoose.Schema({
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AuditCampaign',
    required: true,
    index: true
  },
  action: {
    type: String,
    required: true
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  previousState: {
    type: String
  },
  currentState: {
    type: String,
    required: true
  },
  remarks: {
    type: String
  }
}, {
  timestamps: true
});

const AuditHistory = mongoose.model('AuditHistory', auditHistorySchema);
module.exports = AuditHistory;
