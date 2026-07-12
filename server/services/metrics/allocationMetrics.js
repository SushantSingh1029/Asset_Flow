const Allocation = require('../../models/Allocation');

class AllocationMetrics {
  async getApprovalRate() {
    const stats = await Allocation.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'ACTIVE'] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$status', 'REJECTED'] }, 1, 0] } }
        }
      }
    ]);
    
    if (!stats.length) return { rate: 0, total: 0 };
    const { total, approved } = stats[0];
    return { rate: total > 0 ? (approved / total) * 100 : 0, total };
  }
}

module.exports = new AllocationMetrics();
