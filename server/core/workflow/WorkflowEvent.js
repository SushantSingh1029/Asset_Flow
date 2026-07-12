class WorkflowEvent {
  constructor(workflowName, transitionName, entity, oldState, newState, metadata = {}) {
    this.workflowName = workflowName; // e.g. "ALLOCATION"
    this.transitionName = transitionName; // e.g. "APPROVE_DEPT"
    this.entity = entity; // The actual document (Allocation, Transfer)
    this.oldState = oldState;
    this.newState = newState;
    this.metadata = metadata; // Anything else (userId, asset, etc)
    this.timestamp = new Date();
  }
}

module.exports = WorkflowEvent;
