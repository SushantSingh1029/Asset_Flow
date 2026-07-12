const express = require('express');
const router = express.Router();
const auditController = require('../controllers/audit.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);

// List/Read
router.get('/campaigns', auditController.getAll);
router.get('/campaigns/:id', auditController.getById);
router.get('/campaigns/:id/items', auditController.getItems);

// Exports
router.get('/campaigns/:id/export/pdf', auditController.generatePDF);
router.get('/campaigns/:id/export/excel', auditController.generateExcel);

// Action (Auditor / Admin)
router.put('/campaigns/:id/verify', auditController.verifyItem);
router.put('/campaigns/:id/action', auditController.transition); // START, COMPLETE, CLOSE

// Admin Only
router.use(authorize('Admin', 'Asset Manager'));
router.post('/campaigns', auditController.createCampaign);
router.put('/campaigns/:id/assign', auditController.assign);

module.exports = router;
