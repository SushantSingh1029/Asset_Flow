const userService = require('../services/user.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

class ProfileController {
  getProfile = asyncHandler(async (req, res) => {
    const user = await userService.getUserById(req.user.id);
    res.status(200).json(new ApiResponse(200, user, 'Profile retrieved successfully'));
  });

  updateProfile = asyncHandler(async (req, res) => {
    // Only allow updating specific fields
    const { phone, designation } = req.body;
    const user = await userService.updateUser(req.user.id, { phone, designation }, req.user.id);
    res.status(200).json(new ApiResponse(200, user, 'Profile updated successfully'));
  });

  uploadAvatar = asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(400);
      throw new Error('No file uploaded');
    }
    const avatarUrl = `/uploads/${req.file.filename}`;
    const user = await userService.updateUser(req.user.id, { avatar: avatarUrl }, req.user.id);
    res.status(200).json(new ApiResponse(200, user, 'Avatar uploaded successfully'));
  });

  updateSettings = asyncHandler(async (req, res) => {
    // Basic settings mockup. In a real app we might have a Settings model or add these fields to User model.
    res.status(200).json(new ApiResponse(200, req.body, 'Settings updated successfully'));
  });
}

module.exports = new ProfileController();
