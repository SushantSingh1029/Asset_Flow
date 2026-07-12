const TRANSFER_STATUS = require('../../constants/transferStatus');

class TransferStateMachine {
  constructor() {
    this.transitions = {
      [TRANSFER_STATUS.REQUESTED]: [
        TRANSFER_STATUS.APPROVED,
        TRANSFER_STATUS.REJECTED,
        TRANSFER_STATUS.CANCELLED
      ],
      [TRANSFER_STATUS.APPROVED]: [
        TRANSFER_STATUS.TRANSFERRED,
        TRANSFER_STATUS.CANCELLED
      ],
      [TRANSFER_STATUS.TRANSFERRED]: [
        TRANSFER_STATUS.CLOSED
      ],
      [TRANSFER_STATUS.REJECTED]: [],
      [TRANSFER_STATUS.CANCELLED]: [],
      [TRANSFER_STATUS.CLOSED]: []
    };
  }

  canTransition(currentStatus, nextStatus) {
    const allowedTransitions = this.transitions[currentStatus] || [];
    return allowedTransitions.includes(nextStatus);
  }

  validateTransition(currentStatus, nextStatus) {
    if (!this.canTransition(currentStatus, nextStatus)) {
      throw new Error(`Invalid transfer state transition from ${currentStatus} to ${nextStatus}`);
    }
  }
}

module.exports = new TransferStateMachine();
