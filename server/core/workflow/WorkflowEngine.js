const mongoose = require('mongoose');
const WorkflowEvent = require('./WorkflowEvent');
const EventDispatcher = require('../events/EventDispatcher');

class WorkflowEngine {
  constructor(registry) {
    this.registry = registry;
  }

  /**
   * Execute a state transition
   * @param {string} workflowName - e.g., "ALLOCATION"
   * @param {Object} entity - The Mongoose document
   * @param {string} transitionName - e.g., "APPROVE_DEPT"
   * @param {Object} context - Optional metadata and payload for hooks/guards
   */
  async executeTransition(workflowName, entity, transitionName, context = {}) {
    const workflow = this.registry.getWorkflow(workflowName);
    const transition = workflow.transitions.find(t => t.name === transitionName);

    if (!transition) {
      throw new Error(`Transition ${transitionName} not found in workflow ${workflowName}`);
    }

    if (!transition.canTransition(entity.status)) {
      throw new Error(`Cannot transition ${workflowName} from ${entity.status} using ${transitionName}`);
    }

    // Attach entity to context for guards
    context.entity = entity;
    const oldState = entity.status;

    // 1. Run Guards
    await transition.validateGuards(context);

    // Create session for transaction
    const session = await mongoose.startSession();
    
    try {
      let updatedEntity;
      await session.withTransaction(async () => {
        // 2. Before Hooks
        for (const hook of transition.beforeHooks) {
          await hook(context, session);
        }

        // 3. Update State
        entity.status = transition.toState;
        
        // Ensure atomic updates (optimistic locking could be added via plugins)
        updatedEntity = await entity.save({ session });
        context.entity = updatedEntity; // update context

        // 4. After Hooks
        for (const hook of transition.afterHooks) {
          await hook(context, session);
        }
      });
      
      // Transaction committed successfully
      session.endSession();

      // 5. Dispatch Event (outside of transaction since it triggers side-effects across external systems potentially, 
      // or other collections that might manage their own state. Though internal listeners COULD use the session, 
      // it's cleaner to dispatch after commit to prevent long-running locks, or we can pass session to event dispatcher.)
      const event = new WorkflowEvent(workflowName, transitionName, updatedEntity, oldState, transition.toState, context);
      EventDispatcher.dispatch(`WORKFLOW_${workflowName}_${transitionName}`, event);
      EventDispatcher.dispatch(`WORKFLOW_${workflowName}_STATE_CHANGED`, event);

      return updatedEntity;

    } catch (error) {
      session.endSession();
      throw error;
    }
  }
}

module.exports = WorkflowEngine;
