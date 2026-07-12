const { Department, ActivityLog } = require('../models');

class DepartmentRepository {
  async create(data, createdBy) {
    const department = await Department.create(data);
    
    await ActivityLog.create({
      user: createdBy,
      targetModel: 'Department',
      targetId: department._id,
      action: 'CREATE',
      details: { name: department.name }
    });

    return department;
  }

  async findById(id) {
    return Department.findById(id)
      .populate('manager', 'firstName lastName email')
      .populate('assetManager', 'firstName lastName email')
      .populate('parentDepartment', 'name code');
  }

  async findAll(query, options = {}) {
    const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    const [departments, total] = await Promise.all([
      Department.find({ ...query, isDeleted: false })
        .populate('manager', 'firstName lastName email')
        .populate('assetManager', 'firstName lastName email')
        .populate('parentDepartment', 'name code')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Department.countDocuments({ ...query, isDeleted: false })
    ]);

    return {
      data: departments,
      meta: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async update(id, updateData, updatedBy) {
    const department = await Department.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });

    await ActivityLog.create({
      user: updatedBy,
      targetModel: 'Department',
      targetId: department._id,
      action: 'UPDATE'
    });

    return department;
  }

  async softDelete(id, deletedBy) {
    const department = await Department.findByIdAndUpdate(id, { isDeleted: true, isActive: false }, { new: true });
    
    await ActivityLog.create({
      user: deletedBy,
      targetModel: 'Department',
      targetId: department._id,
      action: 'DELETE'
    });

    return department;
  }
}

module.exports = new DepartmentRepository();
