require('dotenv').config();
const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/database');
const logger = require('./utils/logger');
const chatHandler = require('./socket/handlers/chatHandler');
const authMiddleware = require('./socket/middleware/auth');

const app = express();
const httpServer = createServer(app);

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Connect to MongoDB
connectDB();

// Socket.IO Configuration
const io = new Server(httpServer, {
  cors: {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket', 'polling'],
  pingTimeout: 60000,
  pingInterval: 25000
});

// Socket.IO Authentication Middleware (bypassed for testing)
io.use(authMiddleware);

// Socket.IO Connection Handler
io.on('connection', (socket) => {
  const { userId, aiId } = socket.handshake.auth;
  
  logger.info(`✅ User ${userId} connected for AI ${aiId}`, {
    socketId: socket.id,
    userId,
    aiId
  });

  // Join user to their personal room
  socket.join(`user_${userId}`);
  
  // Set up chat handlers
  chatHandler(io, socket);

  // Handle disconnection
  socket.on('disconnect', (reason) => {
    logger.info(`❌ User ${userId} disconnected: ${reason}`, {
      socketId: socket.id,
      userId,
      reason
    });
  });

  // Handle errors
  socket.on('error', (error) => {
    logger.error('Socket error:', {
      socketId: socket.id,
      userId,
      error: error.message
    });
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    connections: io.engine.clientsCount
  });
});

// API status endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    connections: io.engine.clientsCount
  });
});

// Start server
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  logger.info(`🚀 Socket.IO server running on port ${PORT}`);
  logger.info(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`🤖 Using Mock AI: ${process.env.USE_MOCK_AI === 'true'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

module.exports = { app, io };
