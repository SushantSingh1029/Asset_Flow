const eventBus = require('./index');
const Asset = require('../models/Asset');
const AssetHistory = require('../models/AssetHistory');
const ActivityLog = require('../models/ActivityLog');
const ASSET_STATUS = require('../constants/assetStatus');

// When an allocation is fully approved
eventBus.on('ALLOCATION_APPROVED', async ({ allocation, asset, userId }) => {
  try {
    const oldAsset = await Asset.findById(asset._id);
    
    // 1. Update Asset Status and Holder
    const newAsset = await Asset.findByIdAndUpdate(asset._id, {
      status: ASSET_STATUS.ALLOCATED,
      currentHolder: allocation.allocatedTo
    }, { new: true });

    // 2. Asset History
    await AssetHistory.create({
      asset: asset._id,
      action: 'STATUS_CHANGED',
      performedBy: userId,
      previousValue: oldAsset,
      newValue: newAsset,
      remarks: 'Asset allocated to user'
    });

    // 3. Activity Log
    await ActivityLog.create({
      user: userId,
      action: 'UPDATE',
      entity: 'Asset',
      entityId: asset._id,
      details: `Asset ${newAsset.assetId} allocated successfully.`
    });

  } catch (error) {
    console.error('Error in ALLOCATION_APPROVED asset listener:', error);
  }
});

// When an asset is returned
eventBus.on('RETURN_APPROVED', async ({ allocation, asset, userId }) => {
  try {
    const oldAsset = await Asset.findById(asset._id);
    
    // Update asset
    const newAsset = await Asset.findByIdAndUpdate(asset._id, {
      status: ASSET_STATUS.AVAILABLE,
      $unset: { currentHolder: 1 } // Remove current holder
    }, { new: true });

    await AssetHistory.create({
      asset: asset._id,
      action: 'STATUS_CHANGED',
      performedBy: userId,
      previousValue: oldAsset,
      newValue: newAsset,
      remarks: 'Asset returned and is now available'
    });

    await ActivityLog.create({
      user: userId,
      action: 'UPDATE',
      entity: 'Asset',
      entityId: asset._id,
      details: `Asset ${newAsset.assetId} returned.`
    });
  } catch (error) {
    console.error('Error in RETURN_APPROVED asset listener:', error);
  }
});

// When a transfer is fully approved
eventBus.on('TRANSFER_APPROVED', async ({ transfer, asset, userId }) => {
  try {
    const oldAsset = await Asset.findById(asset._id);
    
    const newAsset = await Asset.findByIdAndUpdate(asset._id, {
      currentHolder: transfer.toUser
    }, { new: true });

    await AssetHistory.create({
      asset: asset._id,
      action: 'TRANSFERRED',
      performedBy: userId,
      previousValue: oldAsset,
      newValue: newAsset,
      remarks: `Asset transferred from user to user`
    });

    await ActivityLog.create({
      user: userId,
      action: 'UPDATE',
      entity: 'Asset',
      entityId: asset._id,
      details: `Asset ${newAsset.assetId} transferred.`
    });
  } catch (error) {
    console.error('Error in TRANSFER_APPROVED asset listener:', error);
  }
});
