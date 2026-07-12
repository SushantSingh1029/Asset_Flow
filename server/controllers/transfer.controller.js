const BaseController = require('../core/BaseController');
const transferWorkflow = require('../services/workflows/transferWorkflow');
const ResponseBuilder = require('../utils/responseBuilder');

class TransferController extends BaseController {
  constructor() {
    super(transferWorkflow);
  }

  async request(req, res) {
    try {
      const { assetId, toUser, reason } = req.body;
      const requestedBy = req.user._id;
      
      const transfer = await this.service.requestTransfer(assetId, requestedBy, toUser, requestedBy, reason);
      return ResponseBuilder.success(res, 'Transfer requested', transfer, null, 201);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to request transfer', error.message);
    }
  }

  async approve(req, res) {
    try {
      const { id } = req.params;
      const approverId = req.user._id;
      const transfer = await this.service.approveTransfer(id, approverId);
      return ResponseBuilder.success(res, 'Transfer approved and Asset transferred', transfer);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to approve transfer', error.message);
    }
  }

  async reject(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const approverId = req.user._id;
      const transfer = await this.service.rejectTransfer(id, approverId, reason);
      return ResponseBuilder.success(res, 'Transfer rejected', transfer);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to reject transfer', error.message);
    }
  }
}

module.exports = new TransferController();
