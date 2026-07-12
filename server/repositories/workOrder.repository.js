const BaseRepository = require('../../core/BaseRepository');
const WorkOrder = require('../../models/WorkOrder');

class WorkOrderRepository extends BaseRepository {
  constructor() {
    super(WorkOrder);
  }
}

module.exports = new WorkOrderRepository();
