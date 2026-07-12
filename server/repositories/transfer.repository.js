const TransferRequest = require('../models/TransferRequest');

class TransferRepository {
  async create(transferData) {
    const transfer = new TransferRequest(transferData);
    return await transfer.save();
  }

  async findById(id) {
    return await TransferRequest.findById(id)
      .populate('asset', 'name assetId status condition')
      .populate('fromUser', 'firstName lastName email department')
      .populate('toUser', 'firstName lastName email department')
      .populate('requestedBy', 'firstName lastName')
      .populate('departmentApprover', 'firstName lastName')
      .populate('managerApprover', 'firstName lastName');
  }

  async update(id, updateData) {
    return await TransferRequest.findByIdAndUpdate(id, updateData, { new: true })
      .populate('asset', 'name assetId status')
      .populate('fromUser', 'firstName lastName email')
      .populate('toUser', 'firstName lastName email');
  }

  async findAndPaginate(filters, sort, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      TransferRequest.find(filters)
        .populate('asset', 'name assetId status')
        .populate('fromUser', 'firstName lastName')
        .populate('toUser', 'firstName lastName')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      TransferRequest.countDocuments(filters)
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
}

module.exports = new TransferRepository();
