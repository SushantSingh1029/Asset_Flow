const Joi = require('joi');

const createBookingResourceSchema = Joi.object({
  resourceId: Joi.string().required(),
  name: Joi.string().required(),
  type: Joi.string().valid('MEETING_ROOM', 'CONFERENCE_ROOM', 'PROJECTOR', 'LAPTOP', 'VEHICLE', 'OTHER').required(),
  capacity: Joi.number().min(1).default(1),
  department: Joi.string().allow('', null), // ObjectId
  location: Joi.string().allow('', null),
  description: Joi.string().allow('', null),
  amenities: Joi.array().items(Joi.string()),
  workingHours: Joi.object({
    start: Joi.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).default('09:00'),
    end: Joi.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).default('18:00')
  }),
  approvalRequired: Joi.boolean().default(true)
});

const updateBookingResourceSchema = createBookingResourceSchema.fork(
  Object.keys(createBookingResourceSchema.describe().keys),
  (schema) => schema.optional()
).keys({
  status: Joi.string().valid('ACTIVE', 'MAINTENANCE', 'RETIRED')
});

const requestBookingSchema = Joi.object({
  resource: Joi.string().required(),
  department: Joi.string().allow('', null),
  purpose: Joi.string().required(),
  startTime: Joi.date().iso().required(),
  endTime: Joi.date().iso().min(Joi.ref('startTime')).required()
});

module.exports = {
  createBookingResourceSchema,
  updateBookingResourceSchema,
  requestBookingSchema
};
