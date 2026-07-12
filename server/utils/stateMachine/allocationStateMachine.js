const ALLOCATION_STATUS = require('../../constants/allocationStatus');

class AllocationStateMachine {
  constructor() {
    this.transitions = {
      [ALLOCATION_STATUS.REQUESTED]: [
        ALLOCATION_STATUS.DEPT_APPROVED,
        ALLOCATION_STATUS.REJECTED,
        ALLOCATION_STATUS.CANCELLED
      ],
      [ALLOCATION_STATUS.DEPT_APPROVED]: [
        ALLOCATION_STATUS.MANAGER_APPROVED,
        ALLOCATION_STATUS.REJECTED,
        ALLOCATION_STATUS.CANCELLED
      ],
      [ALLOCATION_STATUS.MANAGER_APPROVED]: [
        ALLOCATION_STATUS.ALLOCATED,
        ALLOCATION_STATUS.CANCELLED
      ],
      [ALLOCATION_STATUS.ALLOCATED]: [
        ALLOCATION_STATUS.RETURN_REQUESTED,
        ALLOCATION_STATUS.RETURNED // In case direct return is allowed
      ],
      [ALLOCATION_STATUS.RETURN_REQUESTED]: [
        ALLOCATION_STATUS.RETURN_INSPECTING,
        ALLOCATION_STATUS.RETURNED
      ],
      [ALLOCATION_STATUS.RETURN_INSPECTING]: [
        ALLOCATION_STATUS.RETURNED
      ],
      [ALLOCATION_STATUS.RETURNED]: [
        ALLOCATION_STATUS.CLOSED
      ],
      [ALLOCATION_STATUS.REJECTED]: [],
      [ALLOCATION_STATUS.CANCELLED]: [],
      [ALLOCATION_STATUS.CLOSED]: []
    };
  }

  canTransition(currentStatus, nextStatus) {
    const allowedTransitions = this.transitions[currentStatus] || [];
    return allowedTransitions.includes(nextStatus);
  }

  validateTransition(currentStatus, nextStatus) {
    if (!this.canTransition(currentStatus, nextStatus)) {
      throw new Error(`Invalid state transition from ${currentStatus} to ${nextStatus}`);
    }
  }
}

module.exports = new AllocationStateMachine();
