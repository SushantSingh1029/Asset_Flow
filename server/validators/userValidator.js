const Joi = require('joi');
const { ADMIN, MANAGER, EMPLOYEE } = require('../constants/roles');

const createUserSchema = Joi.object({
  firstName: Joi.string().trim().required(),
  lastName: Joi.string().trim().required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'))
    .message('Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character')
    .required(),
  role: Joi.string().valid(ADMIN, MANAGER, EMPLOYEE).default(EMPLOYEE),
  department: Joi.string().hex().length(24).optional(),
  phone: Joi.string().trim().optional(),
  designation: Joi.string().trim().optional(),
  avatar: Joi.string().trim().optional(),
});

const updateUserSchema = Joi.object({
  firstName: Joi.string().trim(),
  lastName: Joi.string().trim(),
  email: Joi.string().email(),
  role: Joi.string().valid(ADMIN, MANAGER, EMPLOYEE),
  department: Joi.string().hex().length(24).allow(null),
  phone: Joi.string().trim().allow(''),
  designation: Joi.string().trim().allow(''),
  avatar: Joi.string().trim().allow(''),
  isActive: Joi.boolean(),
  isDeleted: Joi.boolean()
});

module.exports = {
  createUserSchema,
  updateUserSchema
};
