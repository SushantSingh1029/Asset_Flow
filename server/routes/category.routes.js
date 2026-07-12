const express = require('express');
const categoryController = require('../controllers/category.controller');
const validate = require('../middleware/validate');
const { createCategorySchema, updateCategorySchema } = require('../validators/categoryValidator');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { ADMIN } = require('../constants/roles');

const router = express.Router();

router.use(authenticate);
router.use(authorize(ADMIN)); // Only admin can manage categories

router.route('/')
  .post(validate(createCategorySchema), categoryController.createCategory)
  .get(categoryController.getCategories);

router.route('/:id')
  .get(categoryController.getCategory)
  .put(validate(updateCategorySchema), categoryController.updateCategory)
  .delete(categoryController.deleteCategory);

module.exports = router;
