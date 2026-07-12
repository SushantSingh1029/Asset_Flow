const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const authRepository = require('../repositories/auth.repository');
const generateEmployeeId = require('../utils/generateEmployeeId');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const { ADMIN, EMPLOYEE } = require('../constants/roles');
const { TOKEN } = require('../config/constants');

class AuthService {
  async register(data, adminUserId = null) {
    const { firstName, lastName, email, password, role } = data;

    const existingUser = await authRepository.findUserByEmail(email);
    if (existingUser) {
      throw new ApiError(400, 'Email is already registered');
    }

    // Role logic
    let assignedRole = EMPLOYEE;
    if (role === ADMIN) {
      if (!adminUserId) {
        throw new ApiError(403, 'Only admins can create other admins');
      }
      const creator = await authRepository.findUserById(adminUserId);
      if (!creator || creator.role !== ADMIN) {
        throw new ApiError(403, 'Only admins can create other admins');
      }
      assignedRole = ADMIN;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await authRepository.createUser({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: assignedRole,
      employeeId: generateEmployeeId(),
    });

    await authRepository.logActivity(user._id, 'REGISTER');
    
    // Notifications would go here

    return user;
  }

  async login(email, password) {
    const user = await authRepository.findUserByEmail(email, true);
    if (!user) {
      logger.warn(`Failed login attempt: Invalid email - ${email}`);
      throw new ApiError(401, 'Invalid email or password');
    }

    if (!user.isActive) {
      logger.warn(`Failed login attempt: Disabled account - ${email}`);
      throw new ApiError(403, 'Account is disabled. Please contact administrator.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      logger.warn(`Failed login attempt: Incorrect password - ${email}`);
      throw new ApiError(401, 'Invalid email or password');
    }

    const accessToken = this.generateAccessToken(user._id, user.role);
    const refreshToken = this.generateRefreshToken(user._id);

    // Hash refresh token before saving
    const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

    // Save refresh token and update last login
    await authRepository.updateUser(user._id, {
      refreshToken: hashedRefreshToken,
      lastLogin: new Date(),
    });

    await authRepository.logActivity(user._id, 'LOGIN');

    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.refreshToken;

    return { user: userResponse, accessToken, refreshToken };
  }

  async logout(userId) {
    await authRepository.updateUser(userId, { refreshToken: null });
    await authRepository.logActivity(userId, 'LOGOUT');
  }

  async refreshToken(token) {
    if (!token) {
      throw new ApiError(401, 'Not authorized');
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      
      const user = await authRepository.findUserById(decoded.id, true);
      const hashedIncomingToken = crypto.createHash('sha256').update(token).digest('hex');

      if (!user || user.refreshToken !== hashedIncomingToken) {
        logger.warn(`Invalid refresh token attempt for user ID (or missing user): ${decoded.id || 'Unknown'}`);
        // Nullify token if user exists (possible token reuse/hijack attempt)
        if (user) await authRepository.updateUser(user._id, { refreshToken: null });
        throw new ApiError(401, 'Invalid refresh token');
      }

      if (!user.isActive) {
        logger.warn(`Refresh token attempt on disabled account: ${user.email}`);
        throw new ApiError(403, 'Account is disabled');
      }

      const newAccessToken = this.generateAccessToken(user._id, user.role);
      const newRefreshToken = this.generateRefreshToken(user._id);
      const newHashedRefreshToken = crypto.createHash('sha256').update(newRefreshToken).digest('hex');

      await authRepository.updateUser(user._id, { refreshToken: newHashedRefreshToken });

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      logger.warn(`Refresh token verification failed: ${error.message}`);
      throw new ApiError(401, 'Invalid or expired refresh token');
    }
  }

  async getCurrentUser(userId) {
    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    return user;
  }

  async changePassword(userId, oldPassword, newPassword) {
    const user = await authRepository.findUserById(userId, true);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      throw new ApiError(400, 'Incorrect old password');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await authRepository.updateUser(userId, {
      password: hashedPassword,
      refreshToken: null, // Force re-login on all devices
    });

    await authRepository.logActivity(userId, 'CHANGE_PASSWORD');
  }

  async forgotPassword(email) {
    const user = await authRepository.findUserByEmail(email);
    if (!user) {
      throw new ApiError(404, 'There is no user with that email');
    }

    // Generate token
    const resetToken = crypto.randomBytes(20).toString('hex');
    const resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    const resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 mins

    await authRepository.updateUser(user._id, {
      resetPasswordToken,
      resetPasswordExpire,
    });

    // Simulate email
    console.log(`[EMAIL MOCK] Password reset link: http://localhost:5173/reset-password/${resetToken}`);

    return true;
  }

  async resetPassword(resetToken, newPassword) {
    const resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    
    const user = await authRepository.findUserByResetToken(resetPasswordToken);
    if (!user) {
      throw new ApiError(400, 'Invalid or expired password reset token');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await authRepository.updateUser(user._id, {
      password: hashedPassword,
      resetPasswordToken: undefined,
      resetPasswordExpire: undefined,
      refreshToken: null,
    });

    await authRepository.logActivity(user._id, 'RESET_PASSWORD');
  }

  generateAccessToken(id, role) {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
      expiresIn: TOKEN.ACCESS_EXPIRY || '15m',
    });
  }

  generateRefreshToken(id) {
    return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
      expiresIn: TOKEN.REFRESH_EXPIRY || '7d',
    });
  }
}

module.exports = new AuthService();
