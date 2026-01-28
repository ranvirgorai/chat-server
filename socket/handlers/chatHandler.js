const { v4: uuidv4 } = require('uuid');
const Chat = require('../../models/Chat');
const User = require('../../models/User');
const aiService = require('../../services/aiService');
const logger = require('../../utils/logger');

module.exports = (io, socket) => {
  const { userId, aiId } = socket.handshake.auth;

  /**
   * Handle incoming chat messages
   */
  socket.on('chat_message', async (data) => {
    const { 
      prompt, 
      client_request_id, 
      ai_id, 
      is_private, 
      session_id, 
      type 
    } = data;

    try {
      logger.info('📩 Received chat message', {
        userId,
        client_request_id,
        ai_id,
        type,
        promptLength: prompt?.length
      });

      // Validate required fields
      if (!prompt || !client_request_id || !ai_id || !session_id) {
        logger.error('Missing required fields', { data });
        socket.emit('chat_error', {
          message: 'Missing required fields',
          client_request_id
        });
        return;
      }

      // Get or create user
      const user = await User.findOrCreate(userId);
      if (!user) {
        socket.emit('chat_error', {
          message: 'User not found',
          client_request_id
        });
        return;
      }

      // Check if user has remaining chats
      const hasChatsRemaining = type === 'FREE' 
        ? user.free_chats_remaining > 0 || user.signup_free_remaining > 0
        : user.paid_chats_remaining > 0;

      if (!hasChatsRemaining) {
        logger.warn('No chats remaining', { userId, type });
        socket.emit('chat_error', {
          message: 'No chats remaining',
          client_request_id
        });
        return;
      }

      // Generate chat ID
      const chat_id = uuidv4();

      // Send typing indicator immediately
      socket.emit('ai_typing');
      logger.info('⌨️  Typing indicator sent', { client_request_id });

      // Send message received acknowledgment
      socket.emit('message_received', {
        client_request_id,
        chat_id
      });
      logger.info('📨 Acknowledgment sent', { client_request_id, chat_id });

      // Create chat record in database
      const chat = new Chat({
        chat_id,
        client_request_id,
        user_id: userId,
        ai_id,
        session_id,
        prompt,
        status: 'pending',
        type,
        is_private: is_private || false
      });
      await chat.save();
      logger.info('💾 Chat saved to database', { chat_id });

      // Process with AI service (async)
      processAIResponse(socket, chat, user, type);

    } catch (error) {
      logger.error('Error handling chat message:', {
        error: error.message,
        stack: error.stack,
        userId,
        client_request_id
      });

      socket.emit('chat_error', {
        message: 'Failed to process message',
        client_request_id
      });
    }
  });
};

/**
 * Process AI response asynchronously
 */
async function processAIResponse(socket, chat, user, type) {
  try {
    logger.info('🤖 Processing AI response', { 
      chat_id: chat.chat_id,
      ai_id: chat.ai_id 
    });

    // Call AI service to get response
    const aiResponse = await aiService.generateResponse(
      chat.prompt,
      chat.ai_id,
      user.user_id
    );

    // Update chat record
    chat.response = aiResponse.text;
    chat.status = 'completed';
    chat.completed_at = new Date();
    await chat.save();

    // Update user chat counts
    if (type === 'FREE') {
      if (user.free_chats_remaining > 0) {
        user.free_chats_remaining -= 1;
      } else if (user.signup_free_remaining > 0) {
        user.signup_free_remaining -= 1;
      }
    } else {
      user.paid_chats_remaining -= 1;
    }
    user.last_chat_at = new Date();
    await user.save();

    // Send AI response back to client
    socket.emit('ai_response', {
      chat_id: chat.chat_id,
      status: 'completed',
      client_request_id: chat.client_request_id,
      prompt: chat.prompt,
      response: chat.response,
      created_at: chat.created_at.toISOString(),
      completed_at: chat.completed_at.toISOString(),
      ai_id: chat.ai_id,
      paid_chats_remaining: user.paid_chats_remaining,
      signup_free_remaining: user.signup_free_remaining
    });

    logger.info('✅ AI response sent successfully', {
      userId: user.user_id,
      chat_id: chat.chat_id,
      client_request_id: chat.client_request_id,
      responseLength: chat.response.length
    });

  } catch (error) {
    logger.error('Error processing AI response:', {
      error: error.message,
      stack: error.stack,
      chat_id: chat.chat_id
    });

    // Update chat as failed
    chat.status = 'failed';
    chat.error_message = error.message;
    await chat.save();

    // Send error to client
    socket.emit('chat_error', {
      message: 'AI processing failed',
      client_request_id: chat.client_request_id
    });
  }
}
