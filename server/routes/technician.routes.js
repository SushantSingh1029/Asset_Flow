const express = require('express');
const router = express.Router();
const technicianController = require('../controllers/technician.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);

router.get('/', technicianController.getAll);
router.get('/:id', technicianController.getById);

router.use(authorize('Admin', 'Asset Manager'));
router.post('/', technicianController.create);
router.put('/:id', technicianController.update);
router.delete('/:id', technicianController.delete);

module.exports = router;
