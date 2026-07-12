const EventDispatcher = require('../core/events/EventDispatcher');
const notificationService = require('../services/notification.service');
const activityLogService = require('../services/activityLog.service');
const AssetHistory = require('../models/AssetHistory'); // Simplified History
const Asset = require('../models/Asset'); // Need to fetch old state vs new state for history

// Helper for History
async function createHistory(assetId, action, performedBy, previousValue, newValue, remarks) {
  try {
    await AssetHistory.create({
      asset: assetId, action, performedBy, previousValue, newValue, remarks
    });
  } catch (error) {
    console.error('Failed to create history:', error);
  }
}

EventDispatcher.subscribe('WORKFLOW_ALLOCATION_APPROVE_MANAGER', async (event) => {
  const { entity, metadata, newState } = event; // entity is Allocation
  const userId = metadata.userId;

  await notificationService.send(entity.allocatedTo, 'Allocation Approved', 'Your allocation request was approved.', 'ALLOCATION');
  await activityLogService.log(userId, 'UPDATE', 'Allocation', entity._id, 'Allocation Approved');
});

EventDispatcher.subscribe('WORKFLOW_ALLOCATION_RETURN_APPROVE', async (event) => {
  const { entity, metadata } = event;
  const userId = metadata.userId;

  await activityLogService.log(userId, 'UPDATE', 'Allocation', entity._id, 'Return Approved');
});

EventDispatcher.subscribe('WORKFLOW_TRANSFER_APPROVE', async (event) => {
  const { entity, metadata } = event;
  const userId = metadata.userId;

  await notificationService.send(entity.toUser, 'Transfer Approved', 'Asset transferred to you.', 'TRANSFER');
  await notificationService.send(entity.fromUser, 'Transfer Approved', 'Asset transferred away from you.', 'TRANSFER');
  await activityLogService.log(userId, 'UPDATE', 'Transfer', entity._id, 'Transfer Approved');
});
