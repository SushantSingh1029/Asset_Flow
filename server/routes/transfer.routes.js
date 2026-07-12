const express = require('express');
const router = express.Router();
const transferController = require('../controllers/transfer.controller');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

router.use(authenticate);

router.get('/', transferController.getAll);
router.post('/request', transferController.request);

router.put('/:id/approve', authorize('ADMIN', 'MANAGER'), transferController.approve);
router.put('/:id/reject', authorize('ADMIN', 'MANAGER'), transferController.reject);

module.exports = router;
