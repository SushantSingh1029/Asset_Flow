const Joi = require('joi');
const allocationStatuses = require('../constants/allocationStatus');

const createAllocationSchema = Joi.object({
  asset: Joi.string().hex().length(24).required(),
  allocatedTo: Joi.string().hex().length(24).required(),
  expectedReturnDate: Joi.date().iso().optional(),
  notes: Joi.string().trim().optional()
});

const returnAllocationSchema = Joi.object({
  returnNotes: Joi.string().trim().optional()
});

const updateAllocationSchema = Joi.object({
  expectedReturnDate: Joi.date().iso(),
  status: Joi.string().valid(...Object.values(allocationStatuses)),
  notes: Joi.string().trim()
});

module.exports = {
  createAllocationSchema,
  returnAllocationSchema,
  updateAllocationSchema
};
