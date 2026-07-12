const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../../models/User');

class SocketService {
  constructor() {
    this.io = null;
    this.connectedUsers = new Map(); // Map<userId, socketId>
  }

  init(server) {
    this.io = new Server(server, {
      cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        methods: ['GET', 'POST'],
        credentials: true
      }
    });

    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        if (!token) return next(new Error('Authentication error'));
        
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        socket.userId = decoded.id;
        
        const user = await User.findById(decoded.id).select('role');
        socket.userRole = user.role;
        
        next();
      } catch (err) {
        next(new Error('Authentication error'));
      }
    });

    this.io.on('connection', (socket) => {
      console.log(`Socket connected: ${socket.id} (User: ${socket.userId})`);
      
      this.connectedUsers.set(socket.userId.toString(), socket.id);
      
      // Join role-based rooms
      socket.join(`role:${socket.userRole}`);
      
      // Broadcast online users
      this.io.emit('ONLINE_USERS_UPDATED', this.getOnlineUsersCount());

      socket.on('disconnect', () => {
        console.log(`Socket disconnected: ${socket.id}`);
        this.connectedUsers.delete(socket.userId.toString());
        this.io.emit('ONLINE_USERS_UPDATED', this.getOnlineUsersCount());
      });
    });
  }

  getOnlineUsersCount() {
    return this.connectedUsers.size;
  }

  emitToUser(userId, event, data) {
    if (this.io) {
      const socketId = this.connectedUsers.get(userId.toString());
      if (socketId) {
        this.io.to(socketId).emit(event, data);
      }
    }
  }

  emitToRole(role, event, data) {
    if (this.io) {
      this.io.to(`role:${role}`).emit(event, data);
    }
  }

  emitToAll(event, data) {
    if (this.io) {
      this.io.emit(event, data);
    }
  }
}

module.exports = new SocketService();
