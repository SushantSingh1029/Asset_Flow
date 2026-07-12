const ASSET_STATUS = require('../../constants/assetStatus');

class AssetStateMachine {
  canAllocate(currentStatus) {
    return currentStatus === ASSET_STATUS.AVAILABLE;
  }

  canTransfer(currentStatus) {
    // Only allocated assets can be transferred between users
    return currentStatus === ASSET_STATUS.ALLOCATED;
  }

  canReturn(currentStatus) {
    return currentStatus === ASSET_STATUS.ALLOCATED;
  }

  validateAllocation(currentStatus) {
    if (!this.canAllocate(currentStatus)) {
      throw new Error(`Cannot allocate asset with status: ${currentStatus}. Must be AVAILABLE.`);
    }
  }

  validateTransfer(currentStatus) {
    if (!this.canTransfer(currentStatus)) {
      throw new Error(`Cannot transfer asset with status: ${currentStatus}. Must be ALLOCATED.`);
    }
  }
}

module.exports = new AssetStateMachine();
