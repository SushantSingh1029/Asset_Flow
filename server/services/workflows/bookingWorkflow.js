const BaseService = require('../../core/BaseService');
const bookingRepository = require('../../repositories/booking.repository');
const bookingResourceRepository = require('../../repositories/bookingResource.repository');
const WorkflowEngine = require('../../core/workflow/WorkflowEngine');
const WorkflowRegistry = require('../../core/workflow/WorkflowRegistry');
const BOOKING_STATUS = require('../../constants/bookingStatus');

const engine = new WorkflowEngine(WorkflowRegistry);

class BookingWorkflowService extends BaseService {
  constructor() {
    super(bookingRepository);
  }

  async requestBooking(resourceId, bookedBy, department, purpose, startTime, endTime) {
    // 1. Verify Resource exists & active
    const resource = await bookingResourceRepository.findById(resourceId);
    if (!resource || resource.status !== 'ACTIVE') {
      throw new Error('Resource is not available');
    }

    // 2. Verify Working Hours (simple string comparison assuming format HH:mm and same day bounds)
    const startDate = new Date(startTime);
    const endDate = new Date(endTime);
    
    // Very basic validation (could be enhanced with date-fns on server)
    const startHour = startDate.getHours() * 60 + startDate.getMinutes();
    const endHour = endDate.getHours() * 60 + endDate.getMinutes();
    
    const [resStartH, resStartM] = resource.workingHours.start.split(':').map(Number);
    const [resEndH, resEndM] = resource.workingHours.end.split(':').map(Number);
    const resStart = resStartH * 60 + resStartM;
    const resEnd = resEndH * 60 + resEndM;

    if (startHour < resStart || endHour > resEnd) {
      throw new Error(`Booking outside working hours (${resource.workingHours.start} - ${resource.workingHours.end})`);
    }

    // 3. Pre-flight Overlap Check (Strict check is in workflow guards, but good to fail fast)
    const overlapping = await bookingRepository.findOne({
      resource: resourceId,
      status: { $in: [BOOKING_STATUS.APPROVED, BOOKING_STATUS.CHECKED_IN] },
      $or: [
        { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
      ]
    });
    
    if (overlapping) {
      throw new Error('Resource is already booked during this time period');
    }

    const status = resource.approvalRequired ? BOOKING_STATUS.PENDING_APPROVAL : BOOKING_STATUS.REQUESTED;

    const booking = await bookingRepository.create({
      resource: resourceId,
      bookedBy,
      department,
      purpose,
      startTime,
      endTime,
      status
    });

    // Auto-approve if no approval required
    if (!resource.approvalRequired) {
      return await engine.executeTransition('BOOKING', booking, 'APPROVE', { userId: bookedBy, remarks: 'Auto-approved' });
    }

    return await bookingRepository.findById(booking._id);
  }

  async approveBooking(bookingId, approverId) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw new Error('Booking not found');
    
    booking.approver = approverId;
    return await engine.executeTransition('BOOKING', booking, 'APPROVE', { userId: approverId });
  }

  async rejectBooking(bookingId, approverId, rejectionReason) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw new Error('Booking not found');
    
    booking.approver = approverId;
    booking.rejectionReason = rejectionReason;
    return await engine.executeTransition('BOOKING', booking, 'REJECT', { userId: approverId });
  }

  async checkIn(bookingId, userId) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw new Error('Booking not found');
    return await engine.executeTransition('BOOKING', booking, 'CHECK_IN', { userId });
  }

  async checkOut(bookingId, userId) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw new Error('Booking not found');
    return await engine.executeTransition('BOOKING', booking, 'CHECK_OUT', { userId });
  }

  async complete(bookingId, userId) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw new Error('Booking not found');
    return await engine.executeTransition('BOOKING', booking, 'COMPLETE', { userId });
  }

  async cancel(bookingId, userId) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw new Error('Booking not found');
    return await engine.executeTransition('BOOKING', booking, 'CANCEL', { userId });
  }

  async expire(bookingId) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw new Error('Booking not found');
    return await engine.executeTransition('BOOKING', booking, 'EXPIRE', { userId: 'SYSTEM' });
  }

  async getAll(filters = {}, sort = { startTime: -1 }, page = 1, limit = 10, populate = ['resource', 'bookedBy', 'department', 'approver']) {
    return await super.getAll(filters, sort, page, limit, populate);
  }
}

module.exports = new BookingWorkflowService();
