const mongoose = require('mongoose');
const AUDIT_STATUS = require('../constants/auditStatus');

const auditCampaignSchema = new mongoose.Schema({
  campaignId: {
    type: String,
    unique: true,
    trim: true,
    uppercase: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: Object.values(AUDIT_STATUS),
    default: AUDIT_STATUS.CREATED
  },
  progress: {
    type: Number,
    default: 0
  },
  totalAssets: {
    type: Number,
    default: 0
  },
  verifiedAssets: {
    type: Number,
    default: 0
  },
  missingAssets: {
    type: Number,
    default: 0
  },
  damagedAssets: {
    type: Number,
    default: 0
  },
  misplacedAssets: {
    type: Number,
    default: 0
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

auditCampaignSchema.pre('save', async function(next) {
  if (!this.campaignId) {
    const count = await mongoose.model('AuditCampaign').countDocuments();
    this.campaignId = `AC-${String(count + 1).padStart(5, '0')}`;
  }
  
  if (this.totalAssets > 0) {
    const verifiedSum = this.verifiedAssets + this.missingAssets + this.damagedAssets + this.misplacedAssets;
    this.progress = Math.round((verifiedSum / this.totalAssets) * 100);
  }
  
  next();
});

const AuditCampaign = mongoose.model('AuditCampaign', auditCampaignSchema);
module.exports = AuditCampaign;
