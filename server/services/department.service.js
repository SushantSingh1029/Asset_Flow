const departmentRepository = require('../repositories/department.repository');
const ApiError = require('../utils/ApiError');

class DepartmentService {
  async createDepartment(data, adminId) {
    return departmentRepository.create(data, adminId);
  }

  async getAllDepartments(query, options) {
    const dbQuery = {};
    if (query.search) {
      dbQuery.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { code: { $regex: query.search, $options: 'i' } }
      ];
    }
    if (query.isActive !== undefined) dbQuery.isActive = query.isActive === 'true';

    return departmentRepository.findAll(dbQuery, options);
  }

  async getDepartmentById(id) {
    const department = await departmentRepository.findById(id);
    if (!department) throw new ApiError(404, 'Department not found');
    return department;
  }

  async updateDepartment(id, data, adminId) {
    const department = await departmentRepository.findById(id);
    if (!department) throw new ApiError(404, 'Department not found');
    return departmentRepository.update(id, data, adminId);
  }

  async deleteDepartment(id, adminId) {
    const department = await departmentRepository.findById(id);
    if (!department) throw new ApiError(404, 'Department not found');
    return departmentRepository.softDelete(id, adminId);
  }
}

module.exports = new DepartmentService();
