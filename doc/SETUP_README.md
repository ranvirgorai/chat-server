# MyNaksh AI Chat - Setup Guide

Quick setup instructions to get your AI-powered astrology chat running.

---

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud)
- macOS, Linux, or Windows

---

## 🚀 Quick Setup (5 minutes)

### 1. Install Dependencies

```bash
npm install
```

### 2. Start MongoDB

```bash
# Option 1: Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Option 2: Local MongoDB
brew services start mongodb-community

# Option 3: MongoDB already running
# Skip this step
```

### 3. Configure Environment

The `.env` file is already configured. Just verify:

```bash
cat .env
```

Should show:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/mynaksh_chat
AI_SERVICE_TYPE=ollama
OLLAMA_MODEL=llama3
```

### 4. Install AI (Ollama)

#### If Ollama is NOT installed:

```bash
# macOS
brew install ollama

# Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Windows
# Download from: https://ollama.ai/download
```

#### If Ollama IS installed:

```bash
# Pull the model (if not already done)
ollama pull llama3

# Start Ollama service
ollama serve
```

Keep this terminal running!

### 5. Start the Server

In a **new terminal**:

```bash
npm run dev
```

You should see:
```
🚀 Socket.IO server running on port 3000
📡 Environment: development
🤖 Using Mock AI: true
MongoDB Connected: localhost
```

### 6. Test in Browser

Open: **http://localhost:3000**

Try asking:
- "What is my lucky number today?"
- "Tell me about astrology"
- "My name is John, I was born July 4, 1995"

---

## 🧪 Test with CLI Client

In another terminal:

```bash
node test-client.js
```

Expected output:
```
✅ Connected to server
⌨️  AI is typing...
📨 Message received acknowledgment
🤖 AI Response received
✅ Test completed successfully!
```

---

## ⚙️ Configuration Options

### Switch AI Service

Edit `.env`:

```bash
# Use Ollama (Local, FREE)
AI_SERVICE_TYPE=ollama
OLLAMA_MODEL=llama3

# Use Google Gemini (Cloud, FREE)
AI_SERVICE_TYPE=gemini
GEMINI_API_KEY=your-key-here

# Use OpenAI (Cloud, Paid)
AI_SERVICE_TYPE=openai
OPENAI_API_KEY=sk-your-key-here

# Use Mock (Testing)
AI_SERVICE_TYPE=mock
```

### Change Ollama Model

```bash
# List available models
ollama list

# Download a new model
ollama pull mistral
ollama pull gemma

# Update .env
OLLAMA_MODEL=mistral
```

---

## 🐛 Troubleshooting

### ❌ "Cannot connect to MongoDB"

```bash
# Check if MongoDB is running
mongosh

# Start MongoDB
brew services start mongodb-community
# or
docker start mongodb
```

### ❌ "Ollama API error"

```bash
# Check if Ollama is running
curl http://localhost:11434

# Start Ollama
ollama serve

# Check model name matches .env
ollama list
```

### ❌ "Port 3000 already in use"

```bash
# Find and kill the process
lsof -ti:3000 | xargs kill -9

# Or change port in .env
PORT=3001
```

### ❌ "Model not found"

```bash
# Download the model
ollama pull llama3

# Update .env to match installed model
OLLAMA_MODEL=llama3
```

---

## 📁 Project Structure

```
node-socket-mongo/
├── .env                    # Configuration
├── server.js              # Main server
├── test-client.js         # CLI test client
├── package.json           # Dependencies
├── config/
│   └── database.js        # MongoDB connection
├── models/
│   ├── Chat.js           # Chat message model
│   └── User.js           # User model with quotas
├── services/
│   └── aiService.js      # AI integration (Ollama/Gemini/OpenAI)
├── socket/
│   ├── handlers/
│   │   └── chatHandler.js # Socket.IO event handlers
│   └── middleware/
│       └── auth.js       # Auth (bypassed for testing)
├── utils/
│   └── logger.js         # Winston logger
└── public/
    └── index.html        # Web test interface
```

---

## 🎯 Available Models

| Model | Size | RAM | Speed | Quality |
|-------|------|-----|-------|---------|
| llama3 | 8B | 5GB | Fast | Excellent |
| mistral | 7B | 4GB | Fast | Excellent |
| gemma | 7B | 5GB | Medium | Excellent |
| phi | 2.7B | 2GB | Very Fast | Good |
| llama2:13b | 13B | 8GB | Slower | Excellent |

**Recommendation**: `llama3` (best) or `mistral` (fastest)

---

## 📡 API Endpoints

### Socket.IO Events

**Client → Server:**
- `chat_message` - Send AI chat request

**Server → Client:**
- `ai_typing` - AI is processing
- `message_received` - Acknowledgment
- `ai_response` - AI response ready
- `chat_error` - Error occurred

### REST API

```bash
# Health check
curl http://localhost:3000/health

# Response
{"status":"ok","timestamp":"...","connections":1}
```

---

## 🔄 Restart Everything

If something goes wrong:

```bash
# 1. Stop all processes
# Press Ctrl+C in all terminals

# 2. Kill any stuck processes
lsof -ti:3000 | xargs kill -9
pkill -f ollama

# 3. Start MongoDB
docker start mongodb
# or
brew services start mongodb-community

# 4. Start Ollama
ollama serve

# 5. Start server (in new terminal)
npm run dev

# 6. Test
open http://localhost:3000
```

---

## 📚 Additional Resources

- **Full AI Setup**: [AI_SETUP_GUIDE.md](AI_SETUP_GUIDE.md)
- **Quick AI Start**: [AI_QUICK_START.md](AI_QUICK_START.md)
- **Socket.IO Details**: [SOCKET_IMPLEMENTATION.md](SOCKET_IMPLEMENTATION.md)
- **Ollama Docs**: https://ollama.ai/library
- **API Contract**: [API_CONTRACT.md](API_CONTRACT.md)

---

## ✅ Success Checklist

- [ ] MongoDB running
- [ ] Ollama installed and running (`ollama serve`)
- [ ] Model downloaded (`ollama pull llama3`)
- [ ] Dependencies installed (`npm install`)
- [ ] .env configured correctly
- [ ] Server started (`npm run dev`)
- [ ] Browser test works (http://localhost:3000)
- [ ] AI responds to messages

---

## 💡 Quick Commands

```bash
# Install everything
npm install
brew install ollama
ollama pull llama3

# Start services
docker start mongodb     # or: brew services start mongodb-community
ollama serve             # Keep running in terminal 1
npm run dev             # Keep running in terminal 2

# Test
open http://localhost:3000
node test-client.js

# Check status
curl http://localhost:3000/health
curl http://localhost:11434
mongosh --eval "db.version()"
```

---

## 🎉 You're Ready!

Your AI chat server is now running with:
- ✅ Real-time Socket.IO communication
- ✅ Context-aware AI responses
- ✅ Conversation history
- ✅ Multiple AI personalities
- ✅ MongoDB persistence

Open **http://localhost:3000** and start chatting! 🚀

---

**Need Help?** Check the troubleshooting section above or see [AI_SETUP_GUIDE.md](AI_SETUP_GUIDE.md)
