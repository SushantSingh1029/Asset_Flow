const Joi = require('joi');
const assetStatuses = require('../constants/assetStatus');
const assetConditions = require('../constants/assetCondition');

const createAssetSchema = Joi.object({
  name: Joi.string().trim().required(),
  description: Joi.string().trim().optional().allow(''),
  category: Joi.string().hex().length(24).required(),
  department: Joi.string().hex().length(24).required(),
  serialNumber: Joi.string().trim().optional().allow(''),
  barcode: Joi.string().trim().optional().allow(''),
  manufacturer: Joi.string().trim().optional().allow(''),
  vendor: Joi.string().trim().optional().allow(''),
  modelNumber: Joi.string().trim().optional().allow(''),
  purchaseDate: Joi.date().iso().optional().allow(null),
  purchaseCost: Joi.number().min(0).optional().allow(null),
  currentValue: Joi.number().min(0).optional().allow(null),
  warrantyExpiry: Joi.date().iso().optional().allow(null),
  location: Joi.string().trim().optional().allow(''),
  condition: Joi.string().valid(...Object.values(assetConditions)).default(assetConditions.GOOD),
  status: Joi.string().valid(...Object.values(assetStatuses)).default(assetStatuses.AVAILABLE),
  remarks: Joi.string().trim().optional().allow(''),
});

const updateAssetSchema = Joi.object({
  name: Joi.string().trim(),
  description: Joi.string().trim().allow(''),
  category: Joi.string().hex().length(24),
  department: Joi.string().hex().length(24),
  serialNumber: Joi.string().trim().allow(''),
  barcode: Joi.string().trim().allow(''),
  manufacturer: Joi.string().trim().allow(''),
  vendor: Joi.string().trim().allow(''),
  modelNumber: Joi.string().trim().allow(''),
  purchaseDate: Joi.date().iso().allow(null),
  purchaseCost: Joi.number().min(0).allow(null),
  currentValue: Joi.number().min(0).allow(null),
  warrantyExpiry: Joi.date().iso().allow(null),
  location: Joi.string().trim().allow(''),
  condition: Joi.string().valid(...Object.values(assetConditions)),
  status: Joi.string().valid(...Object.values(assetStatuses)),
  remarks: Joi.string().trim().allow(''),
});

module.exports = {
  createAssetSchema,
  updateAssetSchema
};
