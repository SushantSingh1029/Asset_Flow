const WorkOrder = require('../../models/WorkOrder');

class MaintenanceMetrics {
  async getCostTimeline() {
    return await WorkOrder.aggregate([
      { $match: { actualCost: { $gt: 0 } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          totalCost: { $sum: '$actualCost' },
          estimatedCost: { $sum: '$estimatedCost' }
        }
      },
      { $sort: { _id: 1 } },
      { $limit: 12 }
    ]);
  }

  async getWorkOrderStatus() {
    return await WorkOrder.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
  }
}

module.exports = new MaintenanceMetrics();
