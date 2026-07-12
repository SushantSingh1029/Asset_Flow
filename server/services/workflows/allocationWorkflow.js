const allocationRepository = require('../../repositories/allocation.repository');
const WorkflowEngine = require('../../core/workflow/WorkflowEngine');
const WorkflowRegistry = require('../../core/workflow/WorkflowRegistry');
const ALLOCATION_STATUS = require('../../constants/allocationStatus');

const engine = new WorkflowEngine(WorkflowRegistry);

class AllocationWorkflow {
  async requestAllocation(assetId, requestedBy, allocatedTo, notes, expectedReturnDate) {
    const allocation = await allocationRepository.create({
      asset: assetId,
      requestedBy,
      allocatedTo,
      notes,
      expectedReturnDate,
      status: ALLOCATION_STATUS.REQUESTED
    });
    return await allocationRepository.findById(allocation._id);
  }

  async approveByDepartment(allocationId, approverId) {
    const allocation = await allocationRepository.findById(allocationId);
    if (!allocation) throw new Error('Allocation not found');

    allocation.departmentApprover = approverId;
    return await engine.executeTransition('ALLOCATION', allocation, 'APPROVE_DEPT', { userId: approverId });
  }

  async approveByManager(allocationId, approverId) {
    const allocation = await allocationRepository.findById(allocationId);
    if (!allocation) throw new Error('Allocation not found');

    allocation.managerApprover = approverId;
    allocation.allocationDate = new Date();
    return await engine.executeTransition('ALLOCATION', allocation, 'APPROVE_MANAGER', { userId: approverId });
  }

  async rejectAllocation(allocationId, approverId, rejectionReason) {
    const allocation = await allocationRepository.findById(allocationId);
    if (!allocation) throw new Error('Allocation not found');

    allocation.rejectionReason = rejectionReason;
    return await engine.executeTransition('ALLOCATION', allocation, 'REJECT', { userId: approverId });
  }

  async requestReturn(allocationId, userId, returnNotes) {
    const allocation = await allocationRepository.findById(allocationId);
    if (!allocation) throw new Error('Allocation not found');

    allocation.returnNotes = returnNotes;
    return await engine.executeTransition('ALLOCATION', allocation, 'REQUEST_RETURN', { userId });
  }

  async approveReturn(allocationId, approverId, conditionUpdate) {
    const allocation = await allocationRepository.findById(allocationId);
    if (!allocation) throw new Error('Allocation not found');

    allocation.returnDate = new Date();
    return await engine.executeTransition('ALLOCATION', allocation, 'APPROVE_RETURN', { userId: approverId, conditionUpdate });
  }

  async getAll(filters, sort, page, limit) {
    return await allocationRepository.findAndPaginate(filters, sort, page, limit);
  }
}

module.exports = new AllocationWorkflow();
