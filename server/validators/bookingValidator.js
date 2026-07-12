const Joi = require('joi');
const bookingStatuses = require('../constants/bookingStatus');

const createBookingSchema = Joi.object({
  asset: Joi.string().hex().length(24).required(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().greater(Joi.ref('startDate')).required(),
  purpose: Joi.string().trim().required()
});

const reviewBookingSchema = Joi.object({
  status: Joi.string().valid('APPROVED', 'REJECTED').required(),
  rejectionReason: Joi.string().trim().when('status', {
    is: 'REJECTED',
    then: Joi.required(),
    otherwise: Joi.optional()
  })
});

module.exports = {
  createBookingSchema,
  reviewBookingSchema
};
