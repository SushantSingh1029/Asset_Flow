const Allocation = require('../models/Allocation');

class AllocationRepository {
  async create(allocationData) {
    const allocation = new Allocation(allocationData);
    return await allocation.save();
  }

  async findById(id) {
    return await Allocation.findById(id)
      .populate('asset', 'name assetId status category department condition')
      .populate('requestedBy', 'firstName lastName email department')
      .populate('allocatedTo', 'firstName lastName email department')
      .populate('departmentApprover', 'firstName lastName')
      .populate('managerApprover', 'firstName lastName');
  }

  async update(id, updateData) {
    return await Allocation.findByIdAndUpdate(id, updateData, { new: true })
      .populate('asset', 'name assetId status category department condition')
      .populate('requestedBy', 'firstName lastName email department')
      .populate('allocatedTo', 'firstName lastName email department');
  }

  async findAndPaginate(filters, sort, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      Allocation.find(filters)
        .populate('asset', 'name assetId status')
        .populate('allocatedTo', 'firstName lastName department')
        .populate('requestedBy', 'firstName lastName department')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Allocation.countDocuments(filters)
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
}

module.exports = new AllocationRepository();
