const mongoose = require('mongoose');

const auditReportSchema = new mongoose.Schema({
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AuditCampaign',
    required: true,
    unique: true
  },
  summary: {
    type: String
  },
  verifiedCount: { type: Number, default: 0 },
  missingCount: { type: Number, default: 0 },
  damagedCount: { type: Number, default: 0 },
  misplacedCount: { type: Number, default: 0 },
  recommendations: {
    type: String
  },
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  generatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const AuditReport = mongoose.model('AuditReport', auditReportSchema);
module.exports = AuditReport;
