const assetHistoryService = require('../services/assetHistory.service');
const ResponseBuilder = require('../utils/responseBuilder');

class AssetHistoryController {
  async getHistory(req, res) {
    try {
      const { id } = req.params;
      const history = await assetHistoryService.getHistoryByAsset(id);
      return ResponseBuilder.success(res, 'Asset history retrieved successfully', history);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to retrieve asset history', error.message, 500);
    }
  }
}

module.exports = new AssetHistoryController();
