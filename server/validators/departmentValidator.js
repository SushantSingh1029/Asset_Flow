const Joi = require('joi');

const createDepartmentSchema = Joi.object({
  name: Joi.string().trim().required(),
  code: Joi.string().trim().uppercase().required(),
  description: Joi.string().trim().optional().allow(''),
  manager: Joi.string().hex().length(24).optional().allow(null),
  assetManager: Joi.string().hex().length(24).optional().allow(null),
  parentDepartment: Joi.string().hex().length(24).optional().allow(null)
});

const updateDepartmentSchema = Joi.object({
  name: Joi.string().trim(),
  code: Joi.string().trim().uppercase(),
  description: Joi.string().trim().allow(''),
  manager: Joi.string().hex().length(24).allow(null),
  assetManager: Joi.string().hex().length(24).allow(null),
  parentDepartment: Joi.string().hex().length(24).allow(null),
  isActive: Joi.boolean(),
  isDeleted: Joi.boolean()
});

module.exports = {
  createDepartmentSchema,
  updateDepartmentSchema
};
