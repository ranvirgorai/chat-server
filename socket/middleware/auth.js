const jwt = require('jsonwebtoken');
const logger = require('../../utils/logger');

module.exports = (socket, next) => {
  const { userId, aiId, token } = socket.handshake.auth;

  // BYPASS AUTHENTICATION FOR TESTING
  // Validate required auth parameters
  if (!userId || !aiId) {
    logger.warn('⚠️  Missing userId or aiId, using defaults', {
      userId,
      aiId
    });
    // Use default values if not provided
    socket.handshake.auth.userId = userId || 'test-user-' + Date.now();
    socket.handshake.auth.aiId = aiId || 1;
  }

  logger.info('✅ Connection allowed (auth bypassed for testing)', { 
    userId: socket.handshake.auth.userId, 
    aiId: socket.handshake.auth.aiId 
  });

  // Skip token verification entirely for now
  // TODO: Re-enable authentication in production

  next();
};
