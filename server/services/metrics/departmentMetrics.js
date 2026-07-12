const Department = require('../../models/Department');
const Asset = require('../../models/Asset');

class DepartmentMetrics {
  async getOverview() {
    return await Asset.aggregate([
      { $group: { _id: '$department', assetCount: { $sum: 1 }, totalValue: { $sum: '$purchasePrice' } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'deptInfo' } },
      { $unwind: { path: '$deptInfo', preserveNullAndEmptyArrays: true } },
      { $project: { name: { $ifNull: ['$deptInfo.name', 'Unassigned'] }, assetCount: 1, totalValue: 1 } }
    ]);
  }
}

module.exports = new DepartmentMetrics();
