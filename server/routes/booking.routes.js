const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);

// Anyone can view and request bookings
router.get('/', bookingController.getAll);
router.get('/:id', bookingController.getById);
router.post('/request', bookingController.request);

// The actual user who booked can perform these
router.put('/:id/cancel', bookingController.cancel);
router.put('/:id/check-in', bookingController.checkIn);
router.put('/:id/check-out', bookingController.checkOut);
router.put('/:id/complete', bookingController.complete);

// Only Department Head, Asset Manager, or Admin can approve/reject
router.put('/:id/approve', authorize('Admin', 'Asset Manager', 'Department Head'), bookingController.approve);
router.put('/:id/reject', authorize('Admin', 'Asset Manager', 'Department Head'), bookingController.reject);

module.exports = router;
