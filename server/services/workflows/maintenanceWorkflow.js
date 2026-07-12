const BaseService = require('../../core/BaseService');
const maintenanceRequestRepository = require('../../repositories/maintenanceRequest.repository');
const workOrderRepository = require('../../repositories/workOrder.repository');
const technicianRepository = require('../../repositories/technician.repository');
const WorkflowEngine = require('../../core/workflow/WorkflowEngine');
const WorkflowRegistry = require('../../core/workflow/WorkflowRegistry');
const MAINTENANCE_STATUS = require('../../constants/maintenanceStatus');

const engine = new WorkflowEngine(WorkflowRegistry);

class MaintenanceWorkflowService extends BaseService {
  constructor() {
    // Primary repository is MaintenanceRequest
    super(maintenanceRequestRepository);
  }

  async requestMaintenance(asset, reportedBy, issueTitle, description, priority, category) {
    const request = await maintenanceRequestRepository.create({
      asset,
      reportedBy,
      issueTitle,
      description,
      priority,
      category,
      status: MAINTENANCE_STATUS.REQUESTED
    });
    // Fire event manually for initial creation since it doesn't trigger a transition
    const EventDispatcher = require('../../core/events/EventDispatcher');
    EventDispatcher.dispatch('WORKFLOW_MAINTENANCE_STATE_CHANGED', {
      transitionName: 'REQUEST',
      entity: request,
      oldState: null,
      newState: MAINTENANCE_STATUS.REQUESTED,
      metadata: { userId: reportedBy }
    });
    return request;
  }

  async approveRequest(requestId, approverId) {
    const request = await maintenanceRequestRepository.findById(requestId);
    if (!request) throw new Error('Request not found');
    return await engine.executeTransition('MAINTENANCE', request, 'APPROVE', { userId: approverId });
  }

  async rejectRequest(requestId, approverId, reason) {
    const request = await maintenanceRequestRepository.findById(requestId);
    if (!request) throw new Error('Request not found');
    return await engine.executeTransition('MAINTENANCE', request, 'REJECT', { userId: approverId, remarks: reason });
  }

  async createWorkOrder(requestId, approverId, estimatedCost, estimatedHours) {
    const request = await maintenanceRequestRepository.findById(requestId);
    if (!request) throw new Error('Request not found');

    // Transition request first
    await engine.executeTransition('MAINTENANCE', request, 'CREATE_WORK_ORDER', { userId: approverId });

    // Create Work Order
    const workOrder = await workOrderRepository.create({
      maintenanceRequest: request._id,
      estimatedCost,
      estimatedHours,
      status: MAINTENANCE_STATUS.WORK_ORDER_CREATED
    });

    return workOrder;
  }

  async assignTechnician(workOrderId, technicianId, assignerId) {
    const workOrder = await workOrderRepository.findById(workOrderId);
    if (!workOrder) throw new Error('Work Order not found');

    const technician = await technicianRepository.findById(technicianId);
    if (!technician) throw new Error('Technician not found');

    workOrder.assignedTechnician = technician._id;
    // Update Request status to sync with Work Order
    const request = await maintenanceRequestRepository.findById(workOrder.maintenanceRequest);
    request.status = MAINTENANCE_STATUS.TECHNICIAN_ASSIGNED;
    await request.save();

    return await engine.executeTransition('MAINTENANCE', workOrder, 'ASSIGN_TECHNICIAN', { userId: assignerId });
  }

  async updateWorkOrderStatus(workOrderId, transition, userId, updates = {}) {
    const workOrder = await workOrderRepository.findById(workOrderId);
    if (!workOrder) throw new Error('Work Order not found');

    // Apply any updates before transition (e.g. costs, hours, resolution notes)
    if (updates.actualCost !== undefined) workOrder.actualCost = updates.actualCost;
    if (updates.actualHours !== undefined) workOrder.actualHours = updates.actualHours;
    if (updates.resolutionNotes !== undefined) workOrder.resolutionNotes = updates.resolutionNotes;
    if (updates.partsUsed !== undefined) workOrder.partsUsed = updates.partsUsed;

    const result = await engine.executeTransition('MAINTENANCE', workOrder, transition, { userId });

    // Sync status back to Maintenance Request
    const request = await maintenanceRequestRepository.findById(workOrder.maintenanceRequest);
    request.status = result.status;
    await request.save();

    return result;
  }

  // Override to handle populated fetches
  async getAllRequests(filters = {}, sort = { createdAt: -1 }, page = 1, limit = 10) {
    return await super.getAll(filters, sort, page, limit, ['asset', 'reportedBy']);
  }

  async getAllWorkOrders(filters = {}, sort = { createdAt: -1 }, page = 1, limit = 10) {
    return await workOrderRepository.getAll(filters, sort, page, limit, ['maintenanceRequest', 'assignedTechnician']);
  }
}

module.exports = new MaintenanceWorkflowService();
