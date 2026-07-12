const Joi = require('joi');

const createTransferRequestSchema = Joi.object({
  asset: Joi.string().hex().length(24).required(),
  toUser: Joi.string().hex().length(24).required(),
  reason: Joi.string().trim().required()
});

const reviewTransferRequestSchema = Joi.object({
  status: Joi.string().valid('APPROVED', 'REJECTED').required(),
  rejectionReason: Joi.string().trim().when('status', {
    is: 'REJECTED',
    then: Joi.required(),
    otherwise: Joi.optional()
  })
});

module.exports = {
  createTransferRequestSchema,
  reviewTransferRequestSchema
};
