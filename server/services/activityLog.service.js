const BaseService = require('../core/BaseService');
const ActivityLog = require('../models/ActivityLog');

class ActivityLogService extends BaseService {
  constructor() {
    super({ model: ActivityLog, create: (data) => ActivityLog.create(data) });
  }

  async log(user, action, entity, entityId, details) {
    try {
      await ActivityLog.create({ user, action, entity, entityId, details });
    } catch (error) {
      console.error('Failed to create activity log:', error);
    }
  }
}

module.exports = new ActivityLogService();
