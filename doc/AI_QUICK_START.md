# 🤖 AI Language Model Integration - Quick Start

Your MyNaksh chat server now supports **context-aware AI responses** that can learn from conversation history!

## ✅ What's New

- **🧠 Context Learning**: AI remembers previous messages (last 5 conversations)
- **🎭 Multiple Personalities**: 3 different astrologer personas
- **💻 Local AI Support**: Run completely offline with Ollama
- **☁️ Cloud Options**: Google Gemini (free), OpenAI (paid)
- **🔄 Fallback**: Mock responses if AI unavailable

## 🚀 Quick Setup (2 minutes)

### Option 1: Automated Setup (macOS/Linux)

```bash
# Run the setup script
./setup-ai.sh
```

This will:
- Install Ollama
- Download a language model (mistral recommended)
- Configure your .env file
- Start the AI service

### Option 2: Manual Setup

```bash
# 1. Install Ollama
brew install ollama  # macOS
# or visit: https://ollama.ai

# 2. Download a model
ollama pull mistral

# 3. Start Ollama
ollama serve

# 4. Update .env
AI_SERVICE_TYPE=ollama
OLLAMA_MODEL=mistral

# 5. Restart server
npm run dev
```

## 🧪 Test It

1. Open browser: `http://localhost:3000`
2. Try this conversation:

```
You: "My name is Sarah and I was born March 15, 1990"
AI: "Nice to meet you Sarah! As a Pisces born on March 15..."

You: "What's my zodiac sign?"
AI: "Based on your birth date (March 15, 1990), you're a Pisces!"
```

The AI **remembers** your previous message! 🎉

## 📊 Available AI Services

| Service | Cost | Setup Time | Privacy | Offline |
|---------|------|------------|---------|---------|
| **Ollama** | FREE | 5 min | 100% | ✅ |
| **Gemini** | FREE | 1 min | Cloud | ❌ |
| **OpenAI** | Paid | 1 min | Cloud | ❌ |
| **Mock** | FREE | 0 min | 100% | ✅ |

## 🔧 Configuration (.env)

```bash
# Choose your AI service
AI_SERVICE_TYPE=ollama  # or 'gemini', 'openai', 'mock'

# Ollama (Local - Recommended)
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=mistral  # or 'llama2', 'gemma', 'phi'

# Google Gemini (Free tier)
GEMINI_API_KEY=your-key-here

# OpenAI (Paid)
OPENAI_API_KEY=sk-your-key-here
```

## 📚 Recommended Models

| Model | Size | RAM | Speed | Best For |
|-------|------|-----|-------|----------|
| **mistral** | 7B | 4GB | Fast | Production (Recommended) |
| **llama2** | 7B | 4GB | Medium | General use |
| **gemma** | 7B | 5GB | Medium | Google ecosystem |
| **phi** | 2.7B | 2GB | Very Fast | Low-resource systems |

## 🎭 Astrologer Personalities

1. **Master Ravi** (AI #1) - Traditional Vedic astrologer
2. **Guru Priya** (AI #2) - Relationship & career specialist
3. **Dr. Sharma** (AI #3) - Scientific approach

Customize in: `services/aiService.js`

## 💡 How Context Learning Works

```javascript
// User's conversation history (last 5 messages) is sent to AI
User: "I'm planning to start a business"
AI: "That's exciting! What industry interests you?"

User: "Technology and AI"
AI: "Great choice! Given your interest in AI..." // AI remembers!
```

## 🐛 Troubleshooting

**"Ollama service unavailable"**
```bash
ollama serve
```

**"Model not found"**
```bash
ollama pull mistral
```

**"Out of memory"**
```bash
ollama pull phi  # Smaller model (2GB)
```

## 📖 Full Documentation

- [AI_SETUP_GUIDE.md](AI_SETUP_GUIDE.md) - Complete setup guide
- [SOCKET_IMPLEMENTATION.md](SOCKET_IMPLEMENTATION.md) - Socket.IO docs

## 🎯 System Requirements

- **Minimum**: 4GB RAM, 5GB disk space
- **Recommended**: 8GB RAM, 10GB disk space
- **Best**: 16GB RAM, 20GB disk space

## ⚡ Performance

- **Ollama (mistral)**: 2-5 seconds per response
- **Gemini API**: 1-2 seconds per response
- **OpenAI API**: 1-3 seconds per response
- **Mock**: Instant (for testing)

## 🔐 Privacy

- **Ollama**: 100% private, runs locally, no data sent anywhere
- **Gemini/OpenAI**: Data sent to cloud, subject to their privacy policies

---

## Quick Commands

```bash
# Install AI
./setup-ai.sh

# Start Ollama
ollama serve

# Test a model
ollama run mistral

# List installed models
ollama list

# Start server
npm run dev

# Test in browser
open http://localhost:3000
```

---

**Your AI is ready to chat with context! 🚀**

Need help? Check [AI_SETUP_GUIDE.md](AI_SETUP_GUIDE.md) for detailed instructions.
