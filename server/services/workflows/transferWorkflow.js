const transferRepository = require('../../repositories/transfer.repository');
const WorkflowEngine = require('../../core/workflow/WorkflowEngine');
const WorkflowRegistry = require('../../core/workflow/WorkflowRegistry');
const TRANSFER_STATUS = require('../../constants/transferStatus');

const engine = new WorkflowEngine(WorkflowRegistry);

class TransferWorkflow {
  async requestTransfer(assetId, fromUser, toUser, requestedBy, reason) {
    const transfer = await transferRepository.create({
      asset: assetId,
      fromUser,
      toUser,
      requestedBy,
      reason,
      status: TRANSFER_STATUS.REQUESTED
    });
    return await transferRepository.findById(transfer._id);
  }

  async approveTransfer(transferId, approverId) {
    const transfer = await transferRepository.findById(transferId);
    if (!transfer) throw new Error('Transfer not found');

    transfer.managerApprover = approverId;
    transfer.transferDate = new Date();
    return await engine.executeTransition('TRANSFER', transfer, 'APPROVE', { userId: approverId });
  }

  async rejectTransfer(transferId, approverId, rejectionReason) {
    const transfer = await transferRepository.findById(transferId);
    if (!transfer) throw new Error('Transfer not found');

    transfer.managerApprover = approverId;
    transfer.rejectionReason = rejectionReason;
    return await engine.executeTransition('TRANSFER', transfer, 'REJECT', { userId: approverId });
  }

  async getAll(filters, sort, page, limit) {
    return await transferRepository.findAndPaginate(filters, sort, page, limit);
  }
}

module.exports = new TransferWorkflow();
