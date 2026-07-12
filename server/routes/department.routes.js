const express = require('express');
const departmentController = require('../controllers/department.controller');
const validate = require('../middleware/validate');
const { createDepartmentSchema, updateDepartmentSchema } = require('../validators/departmentValidator');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { ADMIN } = require('../constants/roles');

const router = express.Router();

router.use(authenticate);
router.use(authorize(ADMIN)); // Only admin can manage departments

router.route('/')
  .post(validate(createDepartmentSchema), departmentController.createDepartment)
  .get(departmentController.getDepartments);

router.route('/:id')
  .get(departmentController.getDepartment)
  .put(validate(updateDepartmentSchema), departmentController.updateDepartment)
  .delete(departmentController.deleteDepartment);

module.exports = router;
