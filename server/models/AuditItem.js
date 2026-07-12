const mongoose = require('mongoose');
const VERIFICATION_STATUS = require('../constants/verificationStatus');

const auditItemSchema = new mongoose.Schema({
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AuditCampaign',
    required: true,
    index: true
  },
  asset: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Asset',
    required: true,
    index: true
  },
  auditor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  expectedLocation: {
    type: String
  },
  actualLocation: {
    type: String
  },
  expectedHolder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  actualHolder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  condition: {
    type: String
  },
  verificationStatus: {
    type: String,
    enum: Object.values(VERIFICATION_STATUS),
    default: VERIFICATION_STATUS.PENDING
  },
  remarks: {
    type: String
  },
  photoEvidence: [{
    type: String
  }],
  qrVerified: {
    type: Boolean,
    default: false
  },
  verificationTime: {
    type: Date
  }
}, {
  timestamps: true
});

// Ensure one asset is only verified once per campaign
auditItemSchema.index({ campaign: 1, asset: 1 }, { unique: true });

const AuditItem = mongoose.model('AuditItem', auditItemSchema);
module.exports = AuditItem;
