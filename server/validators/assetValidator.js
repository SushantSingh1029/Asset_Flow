const Joi = require('joi');
const assetStatuses = require('../constants/assetStatus');

const createAssetSchema = Joi.object({
  name: Joi.string().trim().required(),
  description: Joi.string().trim().optional(),
  category: Joi.string().hex().length(24).required(),
  department: Joi.string().hex().length(24).required(),
  serialNumber: Joi.string().trim().optional(),
  purchaseDate: Joi.date().iso().optional(),
  purchaseCost: Joi.number().min(0).optional(),
  supplier: Joi.string().trim().optional(),
  location: Joi.string().trim().optional(),
  warrantyExpiry: Joi.date().iso().optional()
});

const updateAssetSchema = Joi.object({
  name: Joi.string().trim(),
  description: Joi.string().trim(),
  category: Joi.string().hex().length(24),
  department: Joi.string().hex().length(24),
  status: Joi.string().valid(...Object.values(assetStatuses)),
  serialNumber: Joi.string().trim(),
  purchaseDate: Joi.date().iso(),
  purchaseCost: Joi.number().min(0),
  supplier: Joi.string().trim(),
  location: Joi.string().trim(),
  warrantyExpiry: Joi.date().iso()
});

module.exports = {
  createAssetSchema,
  updateAssetSchema
};
