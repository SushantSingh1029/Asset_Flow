const EventDispatcher = require('../core/events/EventDispatcher');
const notificationService = require('../services/notification.service');
const activityLogService = require('../services/activityLog.service');
const AssetHistory = require('../models/AssetHistory'); // Simplified History
const Asset = require('../models/Asset'); // Need to fetch old state vs new state for history
const MaintenanceHistory = require('../models/MaintenanceHistory');
const AuditHistory = require('../models/AuditHistory');
const ASSET_STATUS = require('../constants/assetStatus');
const socketService = require('../core/socket/SocketService');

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
  const { entity, metadata, newState, transitionName } = event; // entity is Allocation
  const userId = metadata.userId;

  await notificationService.send(entity.allocatedTo, 'Allocation Approved', 'Your allocation request was approved.', 'ALLOCATION');
  await activityLogService.log(userId, 'UPDATE', 'Allocation', entity._id, `Allocation ${transitionName}`);
  socketService.emitToAll('DASHBOARD_UPDATED');
  socketService.emitToAll('ACTIVITY_LOGGED');
});

EventDispatcher.subscribe('WORKFLOW_ALLOCATION_RETURN_APPROVE', async (event) => {
  const { entity, metadata } = event;
  const userId = metadata.userId;

  await activityLogService.log(userId, 'UPDATE', 'Allocation', entity._id, 'Return Approved');
});

EventDispatcher.subscribe('WORKFLOW_TRANSFER_APPROVE', async (event) => {
  const { entity, metadata, transitionName } = event;
  const userId = metadata.userId;

  await notificationService.send(entity.toUser, 'Transfer Approved', 'Asset transferred to you.', 'TRANSFER');
  await notificationService.send(entity.fromUser, 'Transfer Approved', 'Asset transferred away from you.', 'TRANSFER');
  await activityLogService.log(userId, 'UPDATE', 'TransferRequest', entity._id, `Transfer ${transitionName}`);
  socketService.emitToAll('DASHBOARD_UPDATED');
  socketService.emitToAll('ACTIVITY_LOGGED');
});

// BOOKING SUBSCRIPTIONS
EventDispatcher.subscribe('WORKFLOW_BOOKING_STATE_CHANGED', async (event) => {
  const { transitionName, entity, oldState, newState, metadata } = event;
  const userId = metadata.userId;

  // 1. Log History
  try {
    await BookingHistory.create({
      booking: entity._id,
      action: transitionName,
      performedBy: userId,
      previousState: oldState,
      currentState: newState,
      remarks: metadata.remarks || `Booking ${transitionName.toLowerCase()}`
    });
  } catch (err) {
    console.error('Failed to save booking history', err);
  }

  // 2. Notifications & Logs
  if (transitionName === 'APPROVE') {
    await notificationService.send(entity.bookedBy, 'Booking Approved', 'Your resource booking has been approved.', 'BOOKING');
  } else if (transitionName === 'REJECT') {
    await notificationService.send(entity.bookedBy, 'Booking Rejected', 'Your resource booking has been rejected.', 'BOOKING');
  } else if (transitionName === 'CANCEL') {
    await notificationService.send(entity.bookedBy, 'Booking Cancelled', 'Your resource booking was cancelled.', 'BOOKING');
  }
  
  await activityLogService.log(userId, 'UPDATE', 'Booking', entity._id, `Booking transitioned to ${newState}`);
});

// MAINTENANCE SUBSCRIPTIONS
EventDispatcher.subscribe('WORKFLOW_MAINTENANCE_STATE_CHANGED', async (event) => {
  const { transitionName, entity, oldState, newState, metadata } = event;
  const userId = metadata.userId;

  // 1. Log Maintenance History
  try {
    await MaintenanceHistory.create({
      maintenanceRequest: entity.maintenanceRequest || entity._id, // Supports both Request and WorkOrder
      workOrder: entity.workOrderNumber ? entity._id : null,
      action: transitionName,
      performedBy: userId,
      previousState: oldState,
      currentState: newState,
      remarks: metadata.remarks || `Maintenance transitioned to ${newState}`
    });
  } catch (err) {
    console.error('Failed to save maintenance history', err);
  }

  // 2. Adjust Asset Status
  try {
    let assetId = null;
    if (entity.asset) assetId = entity.asset;
    else if (entity.maintenanceRequest) {
      // Must fetch the linked request if entity is WorkOrder
      const MaintenanceRequest = require('../models/MaintenanceRequest');
      const req = await MaintenanceRequest.findById(entity.maintenanceRequest);
      if (req) assetId = req.asset;
    }

    if (assetId) {
      const asset = await Asset.findById(assetId);
      if (asset) {
        let changed = false;
        // Lock asset during active maintenance
        if ((newState === 'APPROVED' || newState === 'WORK_ORDER_CREATED') && asset.status !== ASSET_STATUS.MAINTENANCE) {
          asset.status = ASSET_STATUS.MAINTENANCE;
          changed = true;
        } 
        // Unlock asset when completed or aborted
        else if ((newState === 'CLOSED' || newState === 'CANCELLED' || newState === 'REJECTED') && asset.status === ASSET_STATUS.MAINTENANCE) {
          asset.status = ASSET_STATUS.AVAILABLE;
          changed = true;
        }
        
        if (changed) {
          await asset.save();
          // Could also log asset history here if needed
        }
      }
    }
  } catch (err) {
    console.error('Failed to update asset status during maintenance', err);
  }

  // 3. Notifications & Activity Logs
  const notifyUser = entity.reportedBy || null; // Will only notify if the entity has reportedBy (MaintenanceRequest)
  if (notifyUser) {
    if (newState === 'APPROVED') {
      await notificationService.send(notifyUser, 'Maintenance Approved', 'Your maintenance request has been approved.', 'MAINTENANCE');
    } else if (newState === 'CLOSED') {
      await notificationService.send(notifyUser, 'Maintenance Closed', 'Your maintenance request has been resolved and closed.', 'MAINTENANCE');
    }
  }

  await activityLogService.log(userId, 'UPDATE', 'Maintenance', entity._id, `Maintenance ${transitionName}`);
  socketService.emitToAll('DASHBOARD_UPDATED');
  socketService.emitToAll('ACTIVITY_LOGGED');
});

// AUDIT SUBSCRIPTIONS
EventDispatcher.subscribe('WORKFLOW_AUDIT_STATE_CHANGED', async (event) => {
  const { transitionName, entity, oldState, newState, metadata } = event;
  const userId = metadata.userId;

  // 1. Log Audit History
  try {
    await AuditHistory.create({
      campaign: entity._id,
      action: transitionName,
      performedBy: userId,
      previousState: oldState,
      currentState: newState,
      remarks: metadata.remarks || `Audit Campaign transitioned to ${newState}`
    });
  } catch (err) {
    console.error('Failed to save audit history', err);
  }

  // 2. Notify & Activity Log
  await activityLogService.log(userId, 'UPDATE', 'AuditCampaign', entity._id, `Campaign ${entity.campaignId} marked as ${newState}`);
  
  if (newState === 'ASSIGNED') {
    // Notify all assigned auditors (pseudo code, assumes assignments fetch logic in service)
    await notificationService.send(userId, 'Audit Started', `Campaign ${entity.title} is now active.`, 'AUDIT');
  } else if (newState === 'CLOSED') {
    await notificationService.send(entity.createdBy, 'Audit Closed', `Campaign ${entity.title} has been successfully closed.`, 'AUDIT');
    // Final Report is generated by the controller closing it, or here.
  }
  socketService.emitToAll('DASHBOARD_UPDATED');
  socketService.emitToAll('ACTIVITY_LOGGED');
});

// INDIVIDUAL ASSET AUDIT SIDE-EFFECT
EventDispatcher.subscribe('AUDIT_ITEM_VERIFIED', async (event) => {
  const { auditItem, asset, status, remarks, userId } = event;

  let newAssetStatus = asset.status;
  if (status === 'MISSING') {
    newAssetStatus = ASSET_STATUS.LOST;
  } else if (status === 'DAMAGED') {
    newAssetStatus = ASSET_STATUS.DAMAGED;
  } else if (status === 'MISPLACED') {
    // Usually retains available but logs exception
    await notificationService.sendAdmin('Asset Misplaced', `Asset ${asset.name} was found in unexpected location during audit.`, 'AUDIT_ALERT');
  } else if (status === 'RETIRED') {
    newAssetStatus = ASSET_STATUS.RETIRED;
  }

  if (newAssetStatus !== asset.status) {
    const oldAssetStatus = asset.status;
    asset.status = newAssetStatus;
    await asset.save();
    await createHistory(asset._id, `AUDIT_${status}`, userId, oldAssetStatus, newAssetStatus, remarks);
  }

  await activityLogService.log(userId, 'UPDATE', 'Asset', asset._id, `Asset audited: ${status}`);
  socketService.emitToAll('DASHBOARD_UPDATED');
  socketService.emitToAll('ACTIVITY_LOGGED');
});
