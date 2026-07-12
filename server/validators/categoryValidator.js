const Joi = require('joi');

const createCategorySchema = Joi.object({
  name: Joi.string().trim().required(),
  description: Joi.string().trim().optional().allow(''),
  assetPrefix: Joi.string().trim().uppercase().optional().allow(''),
  depreciationYears: Joi.number().min(0).optional(),
  parentCategory: Joi.string().hex().length(24).optional().allow(null)
});

const updateCategorySchema = Joi.object({
  name: Joi.string().trim(),
  description: Joi.string().trim().allow(''),
  assetPrefix: Joi.string().trim().uppercase().allow(''),
  depreciationYears: Joi.number().min(0),
  parentCategory: Joi.string().hex().length(24).allow(null),
  isActive: Joi.boolean(),
  isDeleted: Joi.boolean()
});

module.exports = {
  createCategorySchema,
  updateCategorySchema
};
