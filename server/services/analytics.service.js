const assetMetrics = require('./metrics/assetMetrics');
const allocationMetrics = require('./metrics/allocationMetrics');
const bookingMetrics = require('./metrics/bookingMetrics');
const maintenanceMetrics = require('./metrics/maintenanceMetrics');
const auditMetrics = require('./metrics/auditMetrics');
const departmentMetrics = require('./metrics/departmentMetrics');
const ActivityLog = require('../../models/ActivityLog');
const cacheService = require('../cache/CacheService');

class AnalyticsService {
  async getExecutiveOverview() {
    const cacheKey = 'executive_overview';
    return await cacheService.getOrQuery(cacheKey, async () => {
      const [assets, allocations, audit] = await Promise.all([
        assetMetrics.getHighLevelKPIs(),
        allocationMetrics.getApprovalRate(),
        auditMetrics.getCampaignCompliance()
      ]);

      const auditData = audit[0] || { avgCompliance: 100 };

      return {
        assets,
        allocations,
        audit: auditData
      };
    }, 300); // 5 minutes cache
  }

  async getAssetAnalytics() {
    const cacheKey = 'asset_analytics';
    return await cacheService.getOrQuery(cacheKey, async () => {
      const [statusDist, categoryDist, deptValue] = await Promise.all([
        assetMetrics.getStatusDistribution(),
        assetMetrics.getCategoryDistribution(),
        assetMetrics.getDepartmentValue()
      ]);
      return { statusDist, categoryDist, deptValue };
    }, 600);
  }

  async getMaintenanceAnalytics() {
    const [costTimeline, statusDist] = await Promise.all([
      maintenanceMetrics.getCostTimeline(),
      maintenanceMetrics.getWorkOrderStatus()
    ]);
    return { costTimeline, statusDist };
  }

  async getRecentActivity(limit = 10) {
    // No cache for recent activity
    return await ActivityLog.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('user', 'firstName lastName');
  }
}

module.exports = new AnalyticsService();
