const BaseRepository = require('../../core/BaseRepository');
const MaintenanceRequest = require('../../models/MaintenanceRequest');

class MaintenanceRequestRepository extends BaseRepository {
  constructor() {
    super(MaintenanceRequest);
  }
}

module.exports = new MaintenanceRequestRepository();
