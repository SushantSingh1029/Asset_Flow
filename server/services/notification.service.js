const BaseService = require('../core/BaseService');
const Notification = require('../models/Notification');
const socketService = require('../core/socket/SocketService');

class NotificationService extends BaseService {
  constructor() {
    super({ model: Notification, create: (data) => Notification.create(data) }); // mock repo
  }

  async send(user, title, message, type) {
    try {
      const notification = await Notification.create({ user, title, message, type });
      
      // Broadcast via socket for real-time toaster
      socketService.emitToUser(user, 'NEW_NOTIFICATION', notification);
      
      return notification;
    } catch (error) {
      console.error('Failed to create notification:', error);
    }
  }
}

module.exports = new NotificationService();
