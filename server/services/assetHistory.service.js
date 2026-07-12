const assetHistoryRepository = require('../repositories/assetHistory.repository');

class AssetHistoryService {
  async logAction(assetId, action, performedBy, previousValue = null, newValue = null, remarks = '') {
    const historyData = {
      asset: assetId,
      action,
      performedBy,
      previousValue,
      newValue,
      remarks
    };
    return await assetHistoryRepository.create(historyData);
  }

  async getHistoryByAsset(assetId) {
    return await assetHistoryRepository.findByAssetId(assetId);
  }
}

module.exports = new AssetHistoryService();
