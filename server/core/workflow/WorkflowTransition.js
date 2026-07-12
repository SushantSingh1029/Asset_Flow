class WorkflowTransition {
  constructor(name, fromState, toState, options = {}) {
    this.name = name; // e.g. "APPROVE_DEPT"
    this.fromState = Array.isArray(fromState) ? fromState : [fromState]; // Array of allowed starting states
    this.toState = toState;
    this.guards = options.guards || []; // Array of async functions that return boolean or throw
    this.beforeHooks = options.beforeHooks || []; // Array of async functions to run before committing
    this.afterHooks = options.afterHooks || []; // Array of async functions to run after committing (but inside transaction)
  }

  canTransition(currentState) {
    return this.fromState.includes(currentState);
  }

  async validateGuards(context) {
    for (const guard of this.guards) {
      const passed = await guard(context);
      if (!passed) throw new Error(`Transition guard failed for ${this.name}`);
    }
  }
}

module.exports = WorkflowTransition;
