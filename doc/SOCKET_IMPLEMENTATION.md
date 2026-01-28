# Socket.IO Backend Implementation - Quick Start Guide

## ✅ Implementation Complete

The Socket.IO backend has been successfully implemented based on the provided guide. Authentication is **bypassed** for testing purposes.

## 🎯 Implemented Features

### Socket Events (Client → Server)
- ✅ `chat_message` - Send AI chat messages with proper payload validation

### Socket Events (Server → Client)
- ✅ `ai_typing` - Sent immediately when processing starts
- ✅ `message_received` - Acknowledgment with chat_id
- ✅ `ai_response` - Complete AI response with chat history counts
- ✅ `chat_error` - Error handling with descriptive messages

### Database Models
- ✅ Chat - Stores all chat messages with status tracking
- ✅ User - Manages user chat quotas and balances

### Services
- ✅ AI Service - Mock AI responses for testing (USE_MOCK_AI=true)
- ✅ Logger - Winston-based logging with file and console output

### Middleware
- ✅ Auth - **Bypassed for testing** (allows connections without token)

## 📋 Expected Payload Formats

### Client → Server: `chat_message`
```json
{
  "prompt": "What is my lucky number today?",
  "client_request_id": "123e4567-e89b-12d3-a456-426614174000",
  "ai_id": 1,
  "is_private": false,
  "session_id": "987fcdeb-51a2-43f7-8a9c-426614174abc",
  "type": "FREE"
}
```

### Server → Client: `ai_typing`
No payload - just an event to show typing indicator

### Server → Client: `message_received`
```json
{
  "client_request_id": "123e4567-e89b-12d3-a456-426614174000",
  "chat_id": "abc12345-6789-def0-1234-567890abcdef"
}
```

### Server → Client: `ai_response`
```json
{
  "chat_id": "abc12345-6789-def0-1234-567890abcdef",
  "status": "completed",
  "client_request_id": "123e4567-e89b-12d3-a456-426614174000",
  "prompt": "What is my lucky number today?",
  "response": "Based on your astrological chart, your lucky number today is 7...",
  "created_at": "2026-01-23T10:30:00.000Z",
  "completed_at": "2026-01-23T10:30:15.000Z",
  "ai_id": 1,
  "paid_chats_remaining": 10,
  "signup_free_remaining": 3
}
```

### Server → Client: `chat_error`
```json
{
  "message": "Error description",
  "client_request_id": "123e4567-e89b-12d3-a456-426614174000"
}
```

## 🚀 How to Run

### 1. Start MongoDB
```bash
# Option 1: Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Option 2: Local MongoDB
mongod --dbpath /path/to/your/data
```

### 2. Install Dependencies (if needed)
```bash
npm install
```

### 3. Start the Server
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Expected output:
```
🚀 Socket.IO server running on port 3000
📡 Environment: development
🤖 Using Mock AI: true
```

### 4. Test with the Client
```bash
# In a new terminal
node test-client.js
```

Expected test output:
```
🚀 Starting Socket.IO test client...

✅ Connected to server
📍 Socket ID: abc123xyz

📤 Sending test message...

⌨️  AI is typing...

📨 Message received acknowledgment:
   Client Request ID: test-1737627600000
   Chat ID: abc12345-6789-def0-1234-567890abcdef

🤖 AI Response received:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Chat ID: abc12345-6789-def0-1234-567890abcdef
Status: completed
AI ID: 1

Prompt: What is my lucky number today?

Response: 🌟 Based on your astrological chart...

Chats Remaining:
  - Paid: 10
  - Signup Free: 3
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Test completed successfully!
```

## 🔧 Configuration (.env)

```bash
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/mynaksh_chat

# JWT Secret (not used during authentication bypass)
JWT_SECRET=your-super-secret-jwt-key-change-this

# AI Service Configuration
USE_MOCK_AI=true                                      # Set to true for testing
AI_SERVICE_URL=https://api.openai.com/v1/chat/completions
AI_API_KEY=your-ai-api-key

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:19000

# Logging
LOG_LEVEL=info
```

## 📡 Health Check

```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2026-01-23T10:30:00.000Z",
  "connections": 1
}
```

## 🔍 Key Implementation Details

### 1. Authentication Bypass
The authentication middleware ([socket/middleware/auth.js](socket/middleware/auth.js)) has been modified to **allow all connections** for testing:
- No token verification required
- Default userId and aiId generated if not provided
- All connections are allowed

### 2. Event Flow
1. Client connects with auth data (userId, aiId)
2. Client emits `chat_message` event
3. Server immediately emits `ai_typing`
4. Server emits `message_received` with chat_id
5. Server processes AI response (2 second mock delay)
6. Server emits `ai_response` with complete data
7. If error occurs, server emits `chat_error`

### 3. Mock AI Service
The AI service ([services/aiService.js](services/aiService.js)) provides mock responses when `USE_MOCK_AI=true`:
- Simulates 2-second processing delay
- Returns randomized astrological responses
- No external API calls required for testing

### 4. Database Collections
- **chats** - Stores all chat messages with status tracking
- **users** - Manages user quotas (free, signup_free, paid)

### 5. User Chat Quotas
Default quotas for new users:
- Free chats: 5
- Signup free: 3
- Paid chats: 10 (for testing)

Quotas are decremented after successful AI response.

## 🐛 Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Make sure MongoDB is running on port 27017

### Socket Connection Refused
```
❌ Connection error: Error: xhr poll error
```
**Solution:** Make sure the server is running on port 3000

### No AI Response
Check server logs for errors. Make sure `USE_MOCK_AI=true` in .env file.

## 📝 File Structure

```
node-socket-mongo/
├── .env                          # Environment configuration ✅
├── server.js                     # Main server file ✅
├── test-client.js               # Test client ✅
├── config/
│   └── database.js              # MongoDB connection
├── models/
│   ├── Chat.js                  # Chat model ✅
│   └── User.js                  # User model ✅
├── services/
│   └── aiService.js            # AI service with mock ✅
├── socket/
│   ├── handlers/
│   │   └── chatHandler.js      # Chat event handlers ✅
│   └── middleware/
│       └── auth.js             # Auth middleware (bypassed) ✅
└── utils/
    └── logger.js               # Winston logger
```

## ⚡ Next Steps

1. **Test the Implementation**
   ```bash
   npm run dev
   node test-client.js
   ```

2. **Enable Real AI** (when ready)
   - Set `USE_MOCK_AI=false` in .env
   - Add your OpenAI API key to `AI_API_KEY`
   - Test with real AI responses

3. **Re-enable Authentication** (for production)
   - Restore token verification in [socket/middleware/auth.js](socket/middleware/auth.js)
   - Implement JWT token generation for users
   - Test with valid tokens

4. **Monitor Logs**
   - Server logs: Console output
   - Error logs: `logs/error.log`
   - Combined logs: `logs/combined.log`

## 📚 Resources

- [Socket.IO Documentation](https://socket.io/docs/v4/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [Winston Logger](https://github.com/winstonjs/winston)

---

**Implementation Status:** ✅ Complete and Ready for Testing  
**Last Updated:** January 23, 2026  
**Authentication:** Bypassed for Testing
