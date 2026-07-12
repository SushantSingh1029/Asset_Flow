const { User, ActivityLog } = require('../models');

class AuthRepository {
  async findUserByEmail(email, includePassword = false) {
    let query = User.findOne({ email });
    if (includePassword) {
      query = query.select('+password +refreshToken');
    }
    return query.exec();
  }

  async findUserById(id, includeTokens = false) {
    let query = User.findById(id);
    if (includeTokens) {
      query = query.select('+refreshToken');
    }
    return query.exec();
  }

  async findUserByResetToken(resetPasswordToken, resetPasswordExpire) {
    return User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).exec();
  }

  async createUser(userData) {
    return User.create(userData);
  }

  async updateUser(id, updateData) {
    return User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).exec();
  }

  async logActivity(user, action) {
    return ActivityLog.create({
      user,
      action,
      targetModel: 'User',
      targetId: user,
    });
  }
}

module.exports = new AuthRepository();
