# 🤖 AI Language Model Setup Guide

This guide will help you install and configure a local AI language model that can learn from conversation context and generate intelligent responses.

---

## 🎯 Option 1: Ollama (Recommended - FREE & Local)

**Ollama** runs powerful language models locally on your machine. It's free, private, and learns from conversation context.

### Installation

#### macOS
```bash
# Download and install from website
# Visit: https://ollama.ai/download
# Or use Homebrew:
brew install ollama
```

#### Linux
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

#### Windows
Download from: https://ollama.ai/download

### Setup Steps

1. **Install Ollama** (see above)

2. **Start Ollama Service**
```bash
ollama serve
```

3. **Download a Model** (in a new terminal)
```bash
# Recommended models (choose one):

# Llama 2 (7B) - Good balance, ~4GB RAM
ollama pull llama2

# Mistral (7B) - Fast and efficient, ~4GB RAM
ollama pull mistral

# Gemma (7B) - By Google, optimized, ~5GB RAM
ollama pull gemma

# Phi-2 (2.7B) - Smaller, faster, ~2GB RAM
ollama pull phi

# Llama 2 (13B) - More powerful, ~8GB RAM
ollama pull llama2:13b
```

4. **Test Your Model**
```bash
ollama run llama2
# Type: "Tell me about astrology"
# Press Ctrl+D to exit
```

5. **Update .env File**
```bash
AI_SERVICE_TYPE=ollama
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama2
```

6. **Restart Your Server**
```bash
npm run dev
```

### Model Comparison

| Model | Size | RAM Needed | Speed | Quality |
|-------|------|------------|-------|---------|
| **llama2** | 7B | 4GB | Medium | Very Good |
| **mistral** | 7B | 4GB | Fast | Excellent |
| **gemma** | 7B | 5GB | Medium | Excellent |
| **phi** | 2.7B | 2GB | Very Fast | Good |
| **llama2:13b** | 13B | 8GB | Slower | Excellent |

**Recommendation**: Start with **mistral** for best balance.

---

## 🎯 Option 2: Google Gemini (FREE Cloud API)

Google Gemini offers a free tier that's perfect for development and testing.

### Setup Steps

1. **Get API Key**
   - Visit: https://makersuite.google.com/app/apikey
   - Click "Create API Key"
   - Copy your key

2. **Update .env File**
```bash
AI_SERVICE_TYPE=gemini
GEMINI_API_KEY=your-api-key-here
```

3. **Restart Server**
```bash
npm run dev
```

### Free Tier Limits
- 60 requests per minute
- 1,500 requests per day
- Perfect for testing and small applications

---

## 🎯 Option 3: OpenAI (Paid)

If you prefer OpenAI's GPT models.

### Setup Steps

1. **Get API Key**
   - Visit: https://platform.openai.com/api-keys
   - Create an API key
   - Add billing information

2. **Update .env File**
```bash
AI_SERVICE_TYPE=openai
OPENAI_API_KEY=sk-your-api-key-here
```

3. **Restart Server**
```bash
npm run dev
```

### Pricing (as of 2026)
- GPT-3.5-Turbo: ~$0.002 per 1K tokens
- GPT-4: ~$0.03 per 1K tokens

---

## 🧠 How Context Learning Works

The AI now maintains **conversation history** and learns from it:

### Example Conversation:

**User:** "My birth date is March 15, 1990"  
**AI:** "You're a Pisces! This makes you creative and intuitive..."

**User:** "What's my lucky color?"  
**AI:** "Based on your Pisces sign (March 15, 1990), your lucky colors are sea green and purple..."

The AI **remembers** your birth date from the previous message!

### Technical Details

- **History Tracking**: Last 5 conversations stored per user
- **Context Building**: Previous Q&A pairs sent to AI
- **Personalization**: AI adapts to user's communication style
- **Memory**: Stored in MongoDB, persists across sessions

---

## ⚙️ Configuration Options

### In .env file:

```bash
# Choose your AI service
AI_SERVICE_TYPE=ollama  # or 'openai', 'gemini', 'mock'

# Ollama settings
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama2  # or 'mistral', 'gemma', 'phi', etc.

# Conversation history
# (Currently set to 5, modify in aiService.js)
```

### Customizing Astrologer Personalities

Edit `services/aiService.js` function `getAstrologerSystemPrompt()`:

```javascript
const astrologers = {
  1: 'You are Master Ravi, a wise Vedic astrologer...',
  2: 'You are Guru Priya, specializing in relationships...',
  3: 'You are Dr. Sharma, a scientific astrologer...'
};
```

Add your own astrologer personalities!

---

## 🧪 Testing

1. **Start Ollama** (if using local AI)
```bash
ollama serve
```

2. **Start Your Server**
```bash
npm run dev
```

3. **Open Browser**
```
http://localhost:3000
```

4. **Test Conversation Memory**
```
You: "My name is John and I was born on July 4, 1995"
AI: "Nice to meet you John! As a Cancer..."

You: "What's my zodiac sign?"
AI: "Based on your birth date (July 4, 1995), you're a Cancer!"
```

---

## 🔧 Troubleshooting

### Ollama Issues

**Problem**: "Ollama service unavailable"
```bash
# Solution: Start Ollama service
ollama serve
```

**Problem**: "Model not found"
```bash
# Solution: Download the model
ollama pull llama2
```

**Problem**: "Out of memory"
```bash
# Solution: Use a smaller model
ollama pull phi  # Only 2GB
```

### API Key Issues

**Problem**: "API key not configured"
```bash
# Solution: Check your .env file
cat .env | grep API_KEY
```

**Problem**: "Rate limit exceeded"
```bash
# Solution: Switch to Ollama (unlimited local usage)
AI_SERVICE_TYPE=ollama
```

---

## 📊 Performance Comparison

| Service | Cost | Speed | Privacy | Offline | Context |
|---------|------|-------|---------|---------|---------|
| **Ollama** | Free | Fast* | 100% | Yes | 5 msgs |
| **Gemini** | Free | Very Fast | Cloud | No | 5 msgs |
| **OpenAI** | Paid | Fast | Cloud | No | 5 msgs |
| **Mock** | Free | Instant | 100% | Yes | None |

*Speed depends on your hardware

---

## 🚀 Recommended Setup for Production

1. **Development**: Ollama with Mistral model
2. **Production (Low Traffic)**: Google Gemini (free tier)
3. **Production (High Traffic)**: OpenAI or self-hosted Ollama

---

## 💡 Advanced Features

### Increasing Context Length

In `aiService.js`, line 21:
```javascript
const conversationHistory = await getConversationHistory(userId, aiId, 10); // Increase from 5 to 10
```

### Adjusting AI Personality

Modify temperature in Ollama options:
```javascript
temperature: 0.8  // Higher = more creative (0.0-1.0)
```

### Fine-tuning

You can fine-tune Ollama models with your own data:
```bash
# Create a Modelfile with your custom prompts
ollama create my-astrologer -f Modelfile
```

---

## 📚 Resources

- **Ollama**: https://ollama.ai
- **Ollama Models**: https://ollama.ai/library
- **Gemini API**: https://ai.google.dev
- **OpenAI API**: https://platform.openai.com

---

## ✅ Quick Start Checklist

- [ ] Install Ollama
- [ ] Download a model (`ollama pull llama2`)
- [ ] Start Ollama service (`ollama serve`)
- [ ] Update .env file (`AI_SERVICE_TYPE=ollama`)
- [ ] Restart server (`npm run dev`)
- [ ] Test in browser (`http://localhost:3000`)
- [ ] Try conversation memory!

---

**Your AI is now ready to learn and respond with context! 🎉**
