const Joi = require('joi');

const requestMaintenanceSchema = Joi.object({
  asset: Joi.string().required(),
  issueTitle: Joi.string().required(),
  description: Joi.string().required(),
  priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'CRITICAL').default('MEDIUM'),
  category: Joi.string().valid('HARDWARE', 'SOFTWARE', 'NETWORK', 'PREVENTATIVE', 'OTHER').default('HARDWARE'),
  photos: Joi.array().items(Joi.string()).optional()
});

const createWorkOrderSchema = Joi.object({
  estimatedCost: Joi.number().min(0).default(0),
  estimatedHours: Joi.number().min(0).default(0)
});

const updateWorkOrderSchema = Joi.object({
  actualCost: Joi.number().min(0).optional(),
  actualHours: Joi.number().min(0).optional(),
  resolutionNotes: Joi.string().allow('', null).optional(),
  partsUsed: Joi.array().items(
    Joi.object({
      partName: Joi.string().required(),
      quantity: Joi.number().min(1).required(),
      cost: Joi.number().min(0).required(),
      supplier: Joi.string().allow('', null).optional()
    })
  ).optional()
});

const createTechnicianSchema = Joi.object({
  user: Joi.string().required(),
  employeeReference: Joi.string().required(),
  skills: Joi.array().items(Joi.string()).optional()
});

module.exports = {
  requestMaintenanceSchema,
  createWorkOrderSchema,
  updateWorkOrderSchema,
  createTechnicianSchema
};
