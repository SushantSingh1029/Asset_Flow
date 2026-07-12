const Joi = require('joi');

const createNotificationSchema = Joi.object({
  user: Joi.string().hex().length(24).required(),
  title: Joi.string().trim().required(),
  message: Joi.string().required(),
  type: Joi.string().valid('ALERT', 'INFO', 'ACTION_REQUIRED', 'SUCCESS').optional(),
  actionUrl: Joi.string().uri().optional()
});

module.exports = {
  createNotificationSchema
};
