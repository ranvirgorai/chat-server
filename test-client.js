const io = require('socket.io-client');

// Configuration
const SERVER_URL = 'http://localhost:3000';
const TEST_USER_ID = 'test-user-123';
const AI_ID = 1;

console.log('🚀 Starting Socket.IO test client...\n');

const socket = io(SERVER_URL, {
  auth: {
    userId: TEST_USER_ID,
    aiId: AI_ID,
    token: '' // Optional for development
  },
  transports: ['websocket']
});

socket.on('connect', () => {
  console.log('✅ Connected to server');
  console.log(`📍 Socket ID: ${socket.id}\n`);
  
  // Send test message after a short delay
  setTimeout(() => {
    console.log('📤 Sending test message...\n');
    
    socket.emit('chat_message', {
      prompt: 'What is my lucky number today?',
      client_request_id: `test-${Date.now()}`,
      ai_id: AI_ID,
      is_private: false,
      session_id: `session-${Date.now()}`,
      type: 'FREE'
    });
  }, 1000);
});

socket.on('connect_error', (error) => {
  console.error('❌ Connection error:', error.message);
  console.log('\n💡 Make sure the server is running on', SERVER_URL);
  process.exit(1);
});

socket.on('ai_typing', () => {
  console.log('⌨️  AI is typing...\n');
});

socket.on('message_received', (data) => {
  console.log('📨 Message received acknowledgment:');
  console.log('   Client Request ID:', data.client_request_id);
  console.log('   Chat ID:', data.chat_id);
  console.log('');
});

socket.on('ai_response', (data) => {
  console.log('🤖 AI Response received:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Chat ID:', data.chat_id);
  console.log('Status:', data.status);
  console.log('AI ID:', data.ai_id);
  console.log('\nPrompt:', data.prompt);
  console.log('\nResponse:', data.response);
  console.log('\nChats Remaining:');
  console.log('  - Paid:', data.paid_chats_remaining);
  console.log('  - Signup Free:', data.signup_free_remaining);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  console.log('✅ Test completed successfully!\n');
  
  // Disconnect after receiving response
  setTimeout(() => {
    socket.disconnect();
    process.exit(0);
  }, 1000);
});

socket.on('chat_error', (error) => {
  console.error('❌ Chat error:');
  console.error('   Message:', error.message);
  if (error.client_request_id) {
    console.error('   Client Request ID:', error.client_request_id);
  }
  console.log('');
  
  setTimeout(() => {
    socket.disconnect();
    process.exit(1);
  }, 1000);
});

socket.on('disconnect', (reason) => {
  console.log('❌ Disconnected:', reason);
  if (reason !== 'io client disconnect') {
    process.exit(1);
  }
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n\n👋 Closing connection...');
  socket.disconnect();
  process.exit(0);
});
