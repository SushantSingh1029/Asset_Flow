const BaseRepository = require('../../core/BaseRepository');
const AuditCampaign = require('../../models/AuditCampaign');

class AuditCampaignRepository extends BaseRepository {
  constructor() {
    super(AuditCampaign);
  }
}

module.exports = new AuditCampaignRepository();
