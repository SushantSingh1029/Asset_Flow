const analyticsService = require('../services/analytics.service');
const ResponseBuilder = require('../utils/responseBuilder');

class DashboardController {
  async getOverview(req, res) {
    try {
      const overview = await analyticsService.getExecutiveOverview();
      return ResponseBuilder.success(res, 'Executive overview retrieved', overview);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 500);
    }
  }

  async getAssetAnalytics(req, res) {
    try {
      const analytics = await analyticsService.getAssetAnalytics();
      return ResponseBuilder.success(res, 'Asset analytics retrieved', analytics);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 500);
    }
  }

  async getMaintenanceAnalytics(req, res) {
    try {
      const analytics = await analyticsService.getMaintenanceAnalytics();
      return ResponseBuilder.success(res, 'Maintenance analytics retrieved', analytics);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 500);
    }
  }

  async getRecentActivity(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const activity = await analyticsService.getRecentActivity(limit);
      return ResponseBuilder.success(res, 'Recent activity retrieved', activity);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 500);
    }
  }
}

module.exports = new DashboardController();
