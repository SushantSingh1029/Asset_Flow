const Asset = require('../models/Asset');

class AssetRepository {
  async create(assetData) {
    const asset = new Asset(assetData);
    return await asset.save();
  }

  async findById(id) {
    return await Asset.findById(id)
      .populate('category', 'name assetPrefix')
      .populate('department', 'name')
      .populate('currentHolder', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName')
      .populate('updatedBy', 'firstName lastName');
  }

  async findByAssetId(assetId) {
    return await Asset.findOne({ assetId });
  }

  async findAndPaginate(filters, sort, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    
    // Always filter out deleted unless specified
    if (filters.isDeleted === undefined) {
      filters.isDeleted = false;
    }

    const [data, total] = await Promise.all([
      Asset.find(filters)
        .populate('category', 'name')
        .populate('department', 'name')
        .populate('currentHolder', 'firstName lastName')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean({ virtuals: true }),
      Asset.countDocuments(filters)
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async update(id, updateData) {
    return await Asset.findByIdAndUpdate(id, updateData, { new: true })
      .populate('category', 'name')
      .populate('department', 'name')
      .populate('currentHolder', 'firstName lastName');
  }

  async softDelete(id, deletedBy) {
    return await Asset.findByIdAndUpdate(id, { 
      isDeleted: true,
      deletedBy 
    }, { new: true });
  }

  async insertMany(assetsArray) {
    return await Asset.insertMany(assetsArray);
  }
}

module.exports = new AssetRepository();
