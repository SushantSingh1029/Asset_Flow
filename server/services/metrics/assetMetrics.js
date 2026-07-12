const Asset = require('../../models/Asset');
const mongoose = require('mongoose');

class AssetMetrics {
  async getStatusDistribution() {
    return await Asset.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
  }

  async getCategoryDistribution() {
    return await Asset.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'categoryInfo' } },
      { $unwind: '$categoryInfo' },
      { $project: { name: '$categoryInfo.name', count: 1 } }
    ]);
  }

  async getDepartmentValue() {
    return await Asset.aggregate([
      { $group: { _id: '$department', totalValue: { $sum: '$purchasePrice' }, count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'deptInfo' } },
      { $unwind: { path: '$deptInfo', preserveNullAndEmptyArrays: true } },
      { $project: { department: { $ifNull: ['$deptInfo.name', 'Unassigned'] }, totalValue: 1, count: 1 } },
      { $sort: { totalValue: -1 } }
    ]);
  }

  async getHighLevelKPIs() {
    const results = await Asset.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          available: { $sum: { $cond: [{ $eq: ['$status', 'AVAILABLE'] }, 1, 0] } },
          allocated: { $sum: { $cond: [{ $eq: ['$status', 'ALLOCATED'] }, 1, 0] } },
          maintenance: { $sum: { $cond: [{ $eq: ['$status', 'MAINTENANCE'] }, 1, 0] } },
          damaged: { $sum: { $cond: [{ $eq: ['$status', 'DAMAGED'] }, 1, 0] } },
          lost: { $sum: { $cond: [{ $eq: ['$status', 'LOST'] }, 1, 0] } },
          totalValue: { $sum: '$purchasePrice' }
        }
      }
    ]);
    return results[0] || { total: 0, available: 0, allocated: 0, maintenance: 0, damaged: 0, lost: 0, totalValue: 0 };
  }
}

module.exports = new AssetMetrics();
