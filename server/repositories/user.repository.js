const { User, ActivityLog, Notification } = require('../models');
const generateEmployeeId = require('../utils/generateEmployeeId');

class UserRepository {
  async create(data, createdBy) {
    if (!data.employeeId) {
      data.employeeId = generateEmployeeId();
    }
    const user = await User.create(data);
    
    await ActivityLog.create({
      user: createdBy,
      targetModel: 'User',
      targetId: user._id,
      action: 'CREATE',
      details: { email: user.email }
    });

    await Notification.create({
      user: user._id,
      title: 'Welcome to AssetFlow',
      message: 'Your account has been created successfully.',
      type: 'INFO'
    });

    return user;
  }

  async findById(id) {
    return User.findById(id).populate('department', 'name code').select('-password -refreshToken');
  }

  async findByEmail(email) {
    return User.findOne({ email, isDeleted: false });
  }

  async findAll(query, options = {}) {
    const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find({ ...query, isDeleted: false })
        .populate('department', 'name code')
        .select('-password -refreshToken')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      User.countDocuments({ ...query, isDeleted: false })
    ]);

    return {
      data: users,
      meta: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async update(id, updateData, updatedBy) {
    const user = await User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .populate('department', 'name code')
      .select('-password -refreshToken');

    await ActivityLog.create({
      user: updatedBy,
      targetModel: 'User',
      targetId: user._id,
      action: 'UPDATE'
    });

    return user;
  }

  async softDelete(id, deletedBy) {
    const user = await User.findByIdAndUpdate(id, { isDeleted: true, isActive: false }, { new: true });
    
    await ActivityLog.create({
      user: deletedBy,
      targetModel: 'User',
      targetId: user._id,
      action: 'DELETE'
    });

    return user;
  }
}

module.exports = new UserRepository();
