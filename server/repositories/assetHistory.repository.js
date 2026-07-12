const AssetHistory = require('../models/AssetHistory');

class AssetHistoryRepository {
  async create(historyData) {
    const history = new AssetHistory(historyData);
    return await history.save();
  }

  async findByAssetId(assetId) {
    return await AssetHistory.find({ asset: assetId })
      .populate('performedBy', 'firstName lastName role')
      .sort({ createdAt: -1 });
  }
}

module.exports = new AssetHistoryRepository();
