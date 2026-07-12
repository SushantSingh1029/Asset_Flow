const Joi = require('joi');

const createActivityLogSchema = Joi.object({
  user: Joi.string().hex().length(24).required(),
  action: Joi.string().required(),
  targetModel: Joi.string().valid('Asset', 'User', 'Department', 'Allocation', 'Booking', 'Maintenance', 'Audit', 'Category', 'TransferRequest').required(),
  targetId: Joi.string().hex().length(24).required(),
  details: Joi.object().optional(),
  ipAddress: Joi.string().ip().optional()
});

module.exports = {
  createActivityLogSchema
};
