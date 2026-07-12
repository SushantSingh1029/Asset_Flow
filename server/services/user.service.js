const userRepository = require('../repositories/user.repository');
const ApiError = require('../utils/ApiError');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

class UserService {
  async createUser(data, adminUserId) {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ApiError(400, 'Email already exists');
    }
    const salt = await bcrypt.genSalt(10);
    data.password = await bcrypt.hash(data.password, salt);
    return userRepository.create(data, adminUserId);
  }

  async getAllUsers(query, options) {
    // Handling search and filtering
    const dbQuery = {};
    if (query.search) {
      dbQuery.$or = [
        { firstName: { $regex: query.search, $options: 'i' } },
        { lastName: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
        { employeeId: { $regex: query.search, $options: 'i' } }
      ];
    }
    if (query.role) dbQuery.role = query.role;
    if (query.department) dbQuery.department = query.department;
    if (query.isActive !== undefined) dbQuery.isActive = query.isActive === 'true';

    return userRepository.findAll(dbQuery, options);
  }

  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) throw new ApiError(404, 'User not found');
    return user;
  }

  async updateUser(id, data, updatedBy) {
    const user = await userRepository.findById(id);
    if (!user) throw new ApiError(404, 'User not found');

    if (data.email && data.email !== user.email) {
      const existingUser = await userRepository.findByEmail(data.email);
      if (existingUser) throw new ApiError(400, 'Email already exists');
    }

    if (data.password) {
      const salt = await bcrypt.genSalt(10);
      data.password = await bcrypt.hash(data.password, salt);
      data.refreshToken = null; // force relogin
    }

    return userRepository.update(id, data, updatedBy);
  }

  async deleteUser(id, deletedBy) {
    const user = await userRepository.findById(id);
    if (!user) throw new ApiError(404, 'User not found');
    return userRepository.softDelete(id, deletedBy);
  }

  async resetPassword(id, newPassword, adminId) {
    const user = await userRepository.findById(id);
    if (!user) throw new ApiError(404, 'User not found');
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    return userRepository.update(id, { password: hashedPassword, refreshToken: null }, adminId);
  }
}

module.exports = new UserService();
