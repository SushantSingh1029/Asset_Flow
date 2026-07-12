const AuditCampaign = require('../../models/AuditCampaign');

class AuditMetrics {
  async getCampaignCompliance() {
    return await AuditCampaign.aggregate([
      { $match: { status: 'CLOSED' } },
      {
        $group: {
          _id: null,
          avgCompliance: { $avg: '$progress' },
          totalVerified: { $sum: '$verifiedAssets' },
          totalMissing: { $sum: '$missingAssets' },
          totalDamaged: { $sum: '$damagedAssets' }
        }
      }
    ]);
  }
}

module.exports = new AuditMetrics();
