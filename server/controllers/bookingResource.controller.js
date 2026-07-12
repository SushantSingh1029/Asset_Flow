const BaseController = require('../core/BaseController');
const bookingResourceService = require('../services/bookingResource.service');
const ResponseBuilder = require('../utils/responseBuilder');
const { createBookingResourceSchema, updateBookingResourceSchema } = require('../validators/bookingValidator');

class BookingResourceController extends BaseController {
  constructor() {
    super(bookingResourceService);
  }

  async create(req, res) {
    try {
      const { error, value } = createBookingResourceSchema.validate(req.body, { abortEarly: false });
      if (error) {
        return ResponseBuilder.error(res, 'Validation failed', error.details.map(err => err.message));
      }
      
      const resource = await this.service.create(value);
      return ResponseBuilder.success(res, 'Resource created successfully', resource, null, 201);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to create resource', error.message, 500);
    }
  }

  async update(req, res) {
    try {
      const { error, value } = updateBookingResourceSchema.validate(req.body, { abortEarly: false });
      if (error) {
        return ResponseBuilder.error(res, 'Validation failed', error.details.map(err => err.message));
      }
      
      const resource = await this.service.update(req.params.id, value);
      return ResponseBuilder.success(res, 'Resource updated successfully', resource);
    } catch (error) {
      return ResponseBuilder.error(res, 'Failed to update resource', error.message, 500);
    }
  }
}

module.exports = new BookingResourceController();
