const express = require('express');
const userController = require('../controllers/user.controller');
const validate = require('../middleware/validate');
const { createUserSchema, updateUserSchema } = require('../validators/userValidator');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const upload = require('../utils/upload');
const { ADMIN } = require('../constants/roles');

const router = express.Router();

router.use(authenticate);
router.use(authorize(ADMIN)); // Only admin can manage users

router.route('/')
  .post(validate(createUserSchema), userController.createUser)
  .get(userController.getUsers);

router.route('/:id')
  .get(userController.getUser)
  .put(validate(updateUserSchema), userController.updateUser)
  .delete(userController.deleteUser);

router.patch('/:id/reset-password', userController.resetUserPassword);
router.post('/:id/avatar', upload.single('avatar'), userController.uploadAvatar);

module.exports = router;
