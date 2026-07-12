const userService = require('../services/user.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

class UserController {
  createUser = asyncHandler(async (req, res) => {
    const user = await userService.createUser(req.body, req.user.id);
    res.status(201).json(new ApiResponse(201, user, 'User created successfully'));
  });

  getUsers = asyncHandler(async (req, res) => {
    const { search, role, department, isActive, page, limit, sortBy, sortOrder } = req.query;
    const sort = {};
    if (sortBy) sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    else sort.createdAt = -1;

    const result = await userService.getAllUsers(
      { search, role, department, isActive },
      { page, limit, sort }
    );
    res.status(200).json(new ApiResponse(200, result, 'Users retrieved successfully'));
  });

  getUser = asyncHandler(async (req, res) => {
    const user = await userService.getUserById(req.params.id);
    res.status(200).json(new ApiResponse(200, user, 'User retrieved successfully'));
  });

  updateUser = asyncHandler(async (req, res) => {
    const user = await userService.updateUser(req.params.id, req.body, req.user.id);
    res.status(200).json(new ApiResponse(200, user, 'User updated successfully'));
  });

  deleteUser = asyncHandler(async (req, res) => {
    await userService.deleteUser(req.params.id, req.user.id);
    res.status(200).json(new ApiResponse(200, null, 'User deleted successfully'));
  });

  resetUserPassword = asyncHandler(async (req, res) => {
    await userService.resetPassword(req.params.id, req.body.password, req.user.id);
    res.status(200).json(new ApiResponse(200, null, 'User password reset successfully'));
  });

  uploadAvatar = asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(400);
      throw new Error('No file uploaded');
    }
    const avatarUrl = `/uploads/${req.file.filename}`;
    const user = await userService.updateUser(req.params.id, { avatar: avatarUrl }, req.user.id);
    res.status(200).json(new ApiResponse(200, user, 'Avatar uploaded successfully'));
  });
}

module.exports = new UserController();
