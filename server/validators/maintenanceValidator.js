const Joi = require('joi');
const maintenanceStatuses = require('../constants/maintenanceStatus');

const createMaintenanceSchema = Joi.object({
  asset: Joi.string().hex().length(24).required(),
  title: Joi.string().trim().required(),
  description: Joi.string().trim().required(),
  scheduledDate: Joi.date().iso().required(),
  assignedTo: Joi.string().hex().length(24).optional(),
  vendorName: Joi.string().trim().optional(),
  cost: Joi.number().min(0).optional(),
  notes: Joi.string().trim().optional()
});

const updateMaintenanceSchema = Joi.object({
  title: Joi.string().trim(),
  description: Joi.string().trim(),
  status: Joi.string().valid(...Object.values(maintenanceStatuses)),
  scheduledDate: Joi.date().iso(),
  completionDate: Joi.date().iso(),
  assignedTo: Joi.string().hex().length(24),
  vendorName: Joi.string().trim(),
  cost: Joi.number().min(0),
  notes: Joi.string().trim()
});

module.exports = {
  createMaintenanceSchema,
  updateMaintenanceSchema
};
