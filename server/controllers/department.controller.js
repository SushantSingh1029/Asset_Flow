const departmentService = require('../services/department.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

class DepartmentController {
  createDepartment = asyncHandler(async (req, res) => {
    const department = await departmentService.createDepartment(req.body, req.user.id);
    res.status(201).json(new ApiResponse(201, department, 'Department created successfully'));
  });

  getDepartments = asyncHandler(async (req, res) => {
    const { search, isActive, page, limit, sortBy, sortOrder } = req.query;
    const sort = {};
    if (sortBy) sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    else sort.createdAt = -1;

    const result = await departmentService.getAllDepartments(
      { search, isActive },
      { page, limit, sort }
    );
    res.status(200).json(new ApiResponse(200, result, 'Departments retrieved successfully'));
  });

  getDepartment = asyncHandler(async (req, res) => {
    const department = await departmentService.getDepartmentById(req.params.id);
    res.status(200).json(new ApiResponse(200, department, 'Department retrieved successfully'));
  });

  updateDepartment = asyncHandler(async (req, res) => {
    const department = await departmentService.updateDepartment(req.params.id, req.body, req.user.id);
    res.status(200).json(new ApiResponse(200, department, 'Department updated successfully'));
  });

  deleteDepartment = asyncHandler(async (req, res) => {
    await departmentService.deleteDepartment(req.params.id, req.user.id);
    res.status(200).json(new ApiResponse(200, null, 'Department deleted successfully'));
  });
}

module.exports = new DepartmentController();
