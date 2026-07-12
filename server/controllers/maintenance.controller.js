const BaseController = require('../core/BaseController');
const maintenanceWorkflow = require('../services/workflows/maintenanceWorkflow');
const ResponseBuilder = require('../utils/responseBuilder');
const { requestMaintenanceSchema, createWorkOrderSchema, updateWorkOrderSchema } = require('../validators/maintenanceValidator');

class MaintenanceController extends BaseController {
  constructor() {
    super(maintenanceWorkflow);
  }

  // Requests
  async request(req, res) {
    try {
      const { error, value } = requestMaintenanceSchema.validate(req.body, { abortEarly: false });
      if (error) return ResponseBuilder.error(res, 'Validation failed', error.details.map(err => err.message));
      
      const { asset, issueTitle, description, priority, category } = value;
      const request = await this.service.requestMaintenance(asset, req.user._id, issueTitle, description, priority, category);
      return ResponseBuilder.success(res, 'Maintenance requested successfully', request, null, 201);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  async getAllRequests(req, res) {
    try {
      const requests = await this.service.getAllRequests(req.query);
      return ResponseBuilder.success(res, 'Requests retrieved', requests);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 500);
    }
  }

  async approve(req, res) {
    try {
      const request = await this.service.approveRequest(req.params.id, req.user._id);
      return ResponseBuilder.success(res, 'Request approved', request);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  async reject(req, res) {
    try {
      const request = await this.service.rejectRequest(req.params.id, req.user._id, req.body.reason);
      return ResponseBuilder.success(res, 'Request rejected', request);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  // Work Orders
  async createWorkOrder(req, res) {
    try {
      const { error, value } = createWorkOrderSchema.validate(req.body, { abortEarly: false });
      if (error) return ResponseBuilder.error(res, 'Validation failed', error.details.map(err => err.message));

      const workOrder = await this.service.createWorkOrder(req.params.id, req.user._id, value.estimatedCost, value.estimatedHours);
      return ResponseBuilder.success(res, 'Work Order created', workOrder, null, 201);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  async getAllWorkOrders(req, res) {
    try {
      const workOrders = await this.service.getAllWorkOrders(req.query);
      return ResponseBuilder.success(res, 'Work Orders retrieved', workOrders);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 500);
    }
  }

  async assignTechnician(req, res) {
    try {
      const workOrder = await this.service.assignTechnician(req.params.id, req.body.technicianId, req.user._id);
      return ResponseBuilder.success(res, 'Technician assigned', workOrder);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  // State Transitions
  async updateWorkOrderStatus(req, res) {
    try {
      const { transition } = req.body;
      let updates = {};
      
      // If completing, validate payload
      if (transition === 'COMPLETE') {
        const { error, value } = updateWorkOrderSchema.validate(req.body, { abortEarly: false, allowUnknown: true });
        if (error) return ResponseBuilder.error(res, 'Validation failed', error.details.map(err => err.message));
        updates = value;
      }

      const workOrder = await this.service.updateWorkOrderStatus(req.params.id, transition, req.user._id, updates);
      return ResponseBuilder.success(res, `Work Order transitioned to ${workOrder.status}`, workOrder);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }
}

module.exports = new MaintenanceController();
