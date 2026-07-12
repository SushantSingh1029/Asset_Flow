const express = require('express');
const router = express.Router();
const allocationController = require('../controllers/allocation.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

router.use(authenticate);

router.get('/', allocationController.getAll);
router.post('/request', allocationController.request);

router.put('/:id/approve/dept', authorize('ADMIN', 'MANAGER'), allocationController.approveDepartment);
router.put('/:id/approve/manager', authorize('ADMIN', 'MANAGER'), allocationController.approveManager);
router.put('/:id/reject', authorize('ADMIN', 'MANAGER'), allocationController.reject);

router.post('/:id/return/request', allocationController.requestReturn);
router.put('/:id/return/approve', authorize('ADMIN', 'MANAGER'), allocationController.approveReturn);

module.exports = router;
