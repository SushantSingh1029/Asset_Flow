const BaseService = require('../core/BaseService');
const Notification = require('../models/Notification');

class NotificationService extends BaseService {
  constructor() {
    super({ model: Notification, create: (data) => Notification.create(data) }); // mock repo
  }

  async send(user, title, message, type) {
    try {
      await Notification.create({ user, title, message, type });
    } catch (error) {
      console.error('Failed to create notification:', error);
    }
  }
}

module.exports = new NotificationService();
