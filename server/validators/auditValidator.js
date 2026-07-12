const Joi = require('joi');

const createCampaignSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().required(),
  department: Joi.string().allow('', null).optional(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().min(Joi.ref('startDate')).required()
});

const assignAuditorSchema = Joi.object({
  auditorId: Joi.string().required()
});

const verifyItemSchema = Joi.object({
  assetId: Joi.string().required(),
  status: Joi.string().valid('VERIFIED', 'MISSING', 'DAMAGED', 'MISPLACED', 'RETIRED').required(),
  condition: Joi.string().allow('', null).optional(),
  remarks: Joi.string().allow('', null).optional(),
  photoEvidence: Joi.array().items(Joi.string()).optional()
});

module.exports = {
  createCampaignSchema,
  assignAuditorSchema,
  verifyItemSchema
};
