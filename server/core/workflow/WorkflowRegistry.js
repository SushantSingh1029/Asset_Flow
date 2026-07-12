class WorkflowRegistry {
  constructor() {
    this.workflows = new Map();
  }

  /**
   * Register a workflow for an entity type
   * @param {string} name e.g., "ALLOCATION"
   * @param {Object} definition { states: [], transitions: [] }
   */
  register(name, definition) {
    if (this.workflows.has(name)) {
      throw new Error(`Workflow ${name} already registered`);
    }
    this.workflows.set(name, definition);
  }

  getWorkflow(name) {
    const workflow = this.workflows.get(name);
    if (!workflow) {
      throw new Error(`Workflow ${name} not found`);
    }
    return workflow;
  }
}

module.exports = new WorkflowRegistry();
