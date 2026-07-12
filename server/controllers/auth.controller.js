const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

class AuthController {
  register = asyncHandler(async (req, res) => {
    // If authenticated user is calling this, pass their ID for admin check
    const adminUserId = req.user ? req.user.id : null;
    const user = await authService.register(req.body, adminUserId);
    
    res.status(201).json(new ApiResponse(201, user, 'User registered successfully'));
  });

  login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await authService.login(email, password);

    res.cookie('refreshToken', refreshToken, cookieOptions);
    
    res.status(200).json(new ApiResponse(200, { user, accessToken }, 'Login successful'));
  });

  logout = asyncHandler(async (req, res) => {
    await authService.logout(req.user.id);
    
    res.cookie('refreshToken', 'none', {
      ...cookieOptions,
      expires: new Date(Date.now() + 10 * 1000),
    });
    
    res.status(200).json(new ApiResponse(200, null, 'Logout successful'));
  });

  refreshToken = asyncHandler(async (req, res) => {
    const token = req.cookies.refreshToken;
    const { accessToken, refreshToken } = await authService.refreshToken(token);

    res.cookie('refreshToken', refreshToken, cookieOptions);
    
    res.status(200).json(new ApiResponse(200, { accessToken }, 'Token refreshed successfully'));
  });

  getCurrentUser = asyncHandler(async (req, res) => {
    const user = await authService.getCurrentUser(req.user.id);
    res.status(200).json(new ApiResponse(200, user, 'Current user retrieved'));
  });

  changePassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    await authService.changePassword(req.user.id, oldPassword, newPassword);
    
    res.cookie('refreshToken', 'none', {
      ...cookieOptions,
      expires: new Date(Date.now() + 10 * 1000),
    });

    res.status(200).json(new ApiResponse(200, null, 'Password changed successfully. Please login again.'));
  });

  forgotPassword = asyncHandler(async (req, res) => {
    await authService.forgotPassword(req.body.email);
    res.status(200).json(new ApiResponse(200, null, 'Password reset link sent to email'));
  });

  resetPassword = asyncHandler(async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;
    
    await authService.resetPassword(token, password);
    
    res.status(200).json(new ApiResponse(200, null, 'Password reset successful'));
  });
}

module.exports = new AuthController();
