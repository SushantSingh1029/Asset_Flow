const express = require('express');
const authController = require('../controllers/auth.controller');
const validate = require('../middleware/validate');
const { createUserSchema } = require('../validators/userValidator');
const authenticate = require('../middleware/authenticate');
const Joi = require('joi');

const router = express.Router();

// Validation Schemas for local endpoints
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().required(),
  newPassword: Joi.string()
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'))
    .message('Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character')
    .required()
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required()
});

const resetPasswordSchema = Joi.object({
  password: Joi.string()
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'))
    .message('Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character')
    .required()
});

// Public Routes
router.post('/register', authenticate, validate(createUserSchema), authController.register); // Uses authenticate but doesn't block if no token (handled in controller) for initial setup
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh', authController.refreshToken);
router.post('/forgot-password', validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password/:token', validate(resetPasswordSchema), authController.resetPassword);

// Protected Routes
router.use(authenticate); // Apply authentication to all routes below
router.post('/logout', authController.logout);
router.get('/me', authController.getCurrentUser);
router.post('/change-password', validate(changePasswordSchema), authController.changePassword);

module.exports = router;
