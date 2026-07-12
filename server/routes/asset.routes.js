const express = require('express');
const router = express.Router();
const assetController = require('../controllers/asset.controller');
const assetHistoryController = require('../controllers/assetHistory.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const upload = require('../utils/upload');

// Apply authentication to all asset routes
router.use(authenticate);

// Import & Export
router.post('/import', authorize('ADMIN', 'MANAGER'), upload.single('file'), assetController.import);
router.get('/export', authorize('ADMIN', 'MANAGER'), assetController.export);

// CRUD
router.post('/', authorize('ADMIN', 'MANAGER'), assetController.create);
router.get('/', authorize('ADMIN', 'MANAGER', 'EMPLOYEE'), assetController.getAll);
router.get('/:id', authorize('ADMIN', 'MANAGER', 'EMPLOYEE'), assetController.getById);
router.put('/:id', authorize('ADMIN', 'MANAGER'), assetController.update);
router.delete('/:id', authorize('ADMIN'), assetController.delete);

// History
router.get('/:id/history', authorize('ADMIN', 'MANAGER'), assetHistoryController.getHistory);

// Uploads
router.post('/:id/images', authorize('ADMIN', 'MANAGER'), upload.array('images', 5), assetController.uploadImages);
router.post('/:id/documents', authorize('ADMIN', 'MANAGER'), upload.array('documents', 5), assetController.uploadDocuments);

module.exports = router;
