const { Category, ActivityLog } = require('../models');

class CategoryRepository {
  async create(data, createdBy) {
    const category = await Category.create(data);
    
    await ActivityLog.create({
      user: createdBy,
      targetModel: 'Category',
      targetId: category._id,
      action: 'CREATE',
      details: { name: category.name }
    });

    return category;
  }

  async findById(id) {
    return Category.findById(id).populate('parentCategory', 'name assetPrefix');
  }

  async findAll(query, options = {}) {
    const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    const [categories, total] = await Promise.all([
      Category.find({ ...query, isDeleted: false })
        .populate('parentCategory', 'name assetPrefix')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Category.countDocuments({ ...query, isDeleted: false })
    ]);

    return {
      data: categories,
      meta: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async update(id, updateData, updatedBy) {
    const category = await Category.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });

    await ActivityLog.create({
      user: updatedBy,
      targetModel: 'Category',
      targetId: category._id,
      action: 'UPDATE'
    });

    return category;
  }

  async softDelete(id, deletedBy) {
    const category = await Category.findByIdAndUpdate(id, { isDeleted: true, isActive: false }, { new: true });
    
    await ActivityLog.create({
      user: deletedBy,
      targetModel: 'Category',
      targetId: category._id,
      action: 'DELETE'
    });

    return category;
  }
}

module.exports = new CategoryRepository();
