const express = require('express');
const router = express.Router();
const maintenanceController = require('../controllers/maintenance.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);

// Requests
router.get('/requests', maintenanceController.getAllRequests);
router.post('/requests', maintenanceController.request);
router.put('/requests/:id/approve', authorize('Admin', 'Asset Manager'), maintenanceController.approve);
router.put('/requests/:id/reject', authorize('Admin', 'Asset Manager'), maintenanceController.reject);

// Work Orders
router.get('/work-orders', maintenanceController.getAllWorkOrders);
router.post('/requests/:id/work-order', authorize('Admin', 'Asset Manager'), maintenanceController.createWorkOrder);
router.put('/work-orders/:id/assign', authorize('Admin', 'Asset Manager'), maintenanceController.assignTechnician);
router.put('/work-orders/:id/status', maintenanceController.updateWorkOrderStatus); // Technicians can update status

module.exports = router;
