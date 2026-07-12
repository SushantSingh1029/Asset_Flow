const BaseController = require('../core/BaseController');
const bookingWorkflow = require('../services/workflows/bookingWorkflow');
const ResponseBuilder = require('../utils/responseBuilder');
const { requestBookingSchema } = require('../validators/bookingValidator');

class BookingController extends BaseController {
  constructor() {
    super(bookingWorkflow);
  }

  async request(req, res) {
    try {
      const { error, value } = requestBookingSchema.validate(req.body, { abortEarly: false });
      if (error) {
        return ResponseBuilder.error(res, 'Validation failed', error.details.map(err => err.message));
      }
      
      const bookedBy = req.user._id;
      const { resource, department, purpose, startTime, endTime } = value;

      const booking = await this.service.requestBooking(resource, bookedBy, department, purpose, startTime, endTime);
      return ResponseBuilder.success(res, 'Booking requested successfully', booking, null, 201);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400); // 400 because guards throw validation errors
    }
  }

  async approve(req, res) {
    try {
      const approverId = req.user._id;
      const booking = await this.service.approveBooking(req.params.id, approverId);
      return ResponseBuilder.success(res, 'Booking approved successfully', booking);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  async reject(req, res) {
    try {
      const approverId = req.user._id;
      const { reason } = req.body;
      const booking = await this.service.rejectBooking(req.params.id, approverId, reason);
      return ResponseBuilder.success(res, 'Booking rejected', booking);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  async checkIn(req, res) {
    try {
      const booking = await this.service.checkIn(req.params.id, req.user._id);
      return ResponseBuilder.success(res, 'Checked in successfully', booking);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  async checkOut(req, res) {
    try {
      const booking = await this.service.checkOut(req.params.id, req.user._id);
      return ResponseBuilder.success(res, 'Checked out successfully', booking);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  async complete(req, res) {
    try {
      const booking = await this.service.complete(req.params.id, req.user._id);
      return ResponseBuilder.success(res, 'Booking completed', booking);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }

  async cancel(req, res) {
    try {
      const booking = await this.service.cancel(req.params.id, req.user._id);
      return ResponseBuilder.success(res, 'Booking cancelled', booking);
    } catch (error) {
      return ResponseBuilder.error(res, error.message, error.message, 400);
    }
  }
}

module.exports = new BookingController();
