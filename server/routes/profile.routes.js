const express = require('express');
const profileController = require('../controllers/profile.controller');
const authenticate = require('../middleware/authenticate');
const upload = require('../utils/upload');

const router = express.Router();

router.use(authenticate);

router.route('/me')
  .get(profileController.getProfile)
  .put(profileController.updateProfile);

router.post('/me/avatar', upload.single('avatar'), profileController.uploadAvatar);
router.put('/settings', profileController.updateSettings);

module.exports = router;
