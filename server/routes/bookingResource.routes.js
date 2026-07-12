const express = require('express');
const router = express.Router();
const bookingResourceController = require('../controllers/bookingResource.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);

// Public (authenticated)
router.get('/', bookingResourceController.getAll);
router.get('/:id', bookingResourceController.getById);

// Admin / Asset Manager only
router.use(authorize('Admin', 'Asset Manager'));
router.post('/', bookingResourceController.create);
router.put('/:id', bookingResourceController.update);
router.delete('/:id', bookingResourceController.delete);

module.exports = router;
