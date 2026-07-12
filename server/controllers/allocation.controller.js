const BaseController = require('../core/BaseController');
const allocationWorkflow = require('../services/workflows/allocationWorkflow');
const ResponseBuilder = require('../utils/responseBuilder');

class AllocationController extends BaseController {
  constructor() {
    super(allocationWorkflow); // BaseController expects a service
  }

  async request(req, res) {
    try {
      const { assetId, allocatedTo, notes, expectedReturnDate } = req.body;
      const requestedBy = req.user._id;

      const allocation = await this.service.requestAllocation(assetId, requestedBy, allocatedTo, notes, expectedReturnDate);
      return ResponseBuilder.success(res, 'Allocation requested successfully', allocation, null, 201);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to request allocation', error.message);
    }
  }

  async approveDepartment(req, res) {
    try {
      const { id } = req.params;
      const approverId = req.user._id;
      const allocation = await this.service.approveByDepartment(id, approverId);
      return ResponseBuilder.success(res, 'Department approved successfully', allocation);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to approve', error.message);
    }
  }

  async approveManager(req, res) {
    try {
      const { id } = req.params;
      const approverId = req.user._id;
      const allocation = await this.service.approveByManager(id, approverId);
      return ResponseBuilder.success(res, 'Manager approved and Asset Allocated successfully', allocation);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to approve', error.message);
    }
  }

  async reject(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const approverId = req.user._id;
      const allocation = await this.service.rejectAllocation(id, approverId, reason);
      return ResponseBuilder.success(res, 'Allocation rejected', allocation);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to reject', error.message);
    }
  }

  async requestReturn(req, res) {
    try {
      const { id } = req.params;
      const { returnNotes } = req.body;
      const userId = req.user._id;
      const allocation = await this.service.requestReturn(id, userId, returnNotes);
      return ResponseBuilder.success(res, 'Return requested', allocation);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to request return', error.message);
    }
  }

  async approveReturn(req, res) {
    try {
      const { id } = req.params;
      const { conditionUpdate } = req.body;
      const approverId = req.user._id;
      const allocation = await this.service.approveReturn(id, approverId, conditionUpdate);
      return ResponseBuilder.success(res, 'Return approved and closed', allocation);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to approve return', error.message);
    }
  }
}

module.exports = new AllocationController();
