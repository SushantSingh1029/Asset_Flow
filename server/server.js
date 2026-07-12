require('dotenv').config();
const http = require('http');
const connectDB = require('./config/db');
const app = require('./app');
const socketService = require('./core/socket/SocketService');

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Create HTTP server
const server = http.createServer(app);

// Make io accessible globally if needed
app.set('io', socketService.io);

// Initialize Socket.io
socketService.init(server);

// Start Server
server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
