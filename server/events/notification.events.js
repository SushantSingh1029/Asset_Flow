const eventBus = require('./index');
const Notification = require('../models/Notification');

// Example: Listen for ALLOCATION_REQUESTED
eventBus.on('ALLOCATION_REQUESTED', async ({ allocation, asset, requestedBy }) => {
  try {
    // Notify Department Head (simplified logic, usually we find dept head of the user)
    // Here we'll just log or create a generic admin notification for now
    await Notification.create({
      user: requestedBy, // should be dept head ideally, but for demo we attach to requester
      title: 'Allocation Requested',
      message: `Asset ${asset.name} allocation requested.`,
      type: 'ALLOCATION'
    });
  } catch (error) {
    console.error('Error in ALLOCATION_REQUESTED notification listener:', error);
  }
});

eventBus.on('ALLOCATION_APPROVED', async ({ allocation, asset, userId }) => {
  try {
    await Notification.create({
      user: allocation.allocatedTo,
      title: 'Allocation Approved',
      message: `Your request for ${asset.name} has been fully approved.`,
      type: 'ALLOCATION'
    });
  } catch (error) {
    console.error('Error in ALLOCATION_APPROVED notification listener:', error);
  }
});

eventBus.on('ALLOCATION_REJECTED', async ({ allocation, asset, userId }) => {
  try {
    await Notification.create({
      user: allocation.allocatedTo,
      title: 'Allocation Rejected',
      message: `Your request for ${asset.name} was rejected.`,
      type: 'ALLOCATION'
    });
  } catch (error) {
    console.error('Error in ALLOCATION_REJECTED notification listener:', error);
  }
});

eventBus.on('TRANSFER_REQUESTED', async ({ transfer, asset }) => {
  try {
    await Notification.create({
      user: transfer.toUser,
      title: 'Transfer Requested',
      message: `A transfer for ${asset.name} has been requested to you.`,
      type: 'TRANSFER'
    });
  } catch (error) {
    console.error('Error in TRANSFER_REQUESTED notification listener:', error);
  }
});

eventBus.on('TRANSFER_APPROVED', async ({ transfer, asset }) => {
  try {
    await Notification.create({
      user: transfer.fromUser,
      title: 'Transfer Approved',
      message: `Your transfer of ${asset.name} has been approved.`,
      type: 'TRANSFER'
    });
    await Notification.create({
      user: transfer.toUser,
      title: 'Transfer Approved',
      message: `${asset.name} has been transferred to you.`,
      type: 'TRANSFER'
    });
  } catch (error) {
    console.error('Error in TRANSFER_APPROVED notification listener:', error);
  }
});
