const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);
router.use(authorize('Admin', 'Asset Manager', 'Department Head'));

router.get('/overview', dashboardController.getOverview);
router.get('/assets', dashboardController.getAssetAnalytics);
router.get('/maintenance', dashboardController.getMaintenanceAnalytics);
router.get('/activity', dashboardController.getRecentActivity);

module.exports = router;
