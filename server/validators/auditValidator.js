const Joi = require('joi');
const auditStatuses = require('../constants/auditStatus');

const createAuditSchema = Joi.object({
  title: Joi.string().trim().required(),
  description: Joi.string().trim().optional(),
  scheduledDate: Joi.date().iso().required(),
  assignedAuditors: Joi.array().items(Joi.string().hex().length(24)).optional(),
  department: Joi.string().hex().length(24).optional()
});

const updateAuditSchema = Joi.object({
  title: Joi.string().trim(),
  description: Joi.string().trim(),
  status: Joi.string().valid(...Object.values(auditStatuses)),
  scheduledDate: Joi.date().iso(),
  completionDate: Joi.date().iso(),
  assignedAuditors: Joi.array().items(Joi.string().hex().length(24)),
  department: Joi.string().hex().length(24),
  findings: Joi.string().trim()
});

module.exports = {
  createAuditSchema,
  updateAuditSchema
};
