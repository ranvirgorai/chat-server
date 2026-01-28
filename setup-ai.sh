#!/bin/bash

# 🤖 Quick Setup Script for AI Language Model
# This script helps you install and configure Ollama on macOS/Linux

echo "🤖 MyNaksh AI Setup Script"
echo "=========================="
echo ""

# Detect OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macos"
    echo "✅ Detected: macOS"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="linux"
    echo "✅ Detected: Linux"
else
    echo "❌ Unsupported OS. Please install manually from https://ollama.ai"
    exit 1
fi

echo ""
echo "This script will:"
echo "1. Install Ollama (if not installed)"
echo "2. Download a language model"
echo "3. Configure your .env file"
echo "4. Start Ollama service"
echo ""
read -p "Continue? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Setup cancelled."
    exit 0
fi

# Check if Ollama is already installed
if command -v ollama &> /dev/null; then
    echo "✅ Ollama is already installed"
else
    echo "📦 Installing Ollama..."
    
    if [[ "$OS" == "macos" ]]; then
        # Check if Homebrew is installed
        if command -v brew &> /dev/null; then
            echo "   Using Homebrew..."
            brew install ollama
        else
            echo "   Please install Ollama manually from: https://ollama.ai/download"
            echo "   Or install Homebrew first: https://brew.sh"
            exit 1
        fi
    elif [[ "$OS" == "linux" ]]; then
        echo "   Downloading installer..."
        curl -fsSL https://ollama.ai/install.sh | sh
    fi
fi

echo ""
echo "✅ Ollama installed!"
echo ""

# Start Ollama service in background
echo "🚀 Starting Ollama service..."
ollama serve > /dev/null 2>&1 &
OLLAMA_PID=$!
sleep 3

# Check if Ollama is running
if ! curl -s http://localhost:11434 > /dev/null; then
    echo "❌ Failed to start Ollama service"
    exit 1
fi

echo "✅ Ollama service running (PID: $OLLAMA_PID)"
echo ""

# Choose a model
echo "📚 Available Models:"
echo "1. mistral (7B) - Recommended: Fast & Excellent quality"
echo "2. llama2 (7B) - Good balance"
echo "3. gemma (7B) - By Google"
echo "4. phi (2.7B) - Smaller, faster"
echo "5. llama2:13b (13B) - More powerful (needs 8GB RAM)"
echo ""
read -p "Choose a model (1-5, default: 1): " model_choice
model_choice=${model_choice:-1}

case $model_choice in
    1)
        MODEL="mistral"
        ;;
    2)
        MODEL="llama2"
        ;;
    3)
        MODEL="gemma"
        ;;
    4)
        MODEL="phi"
        ;;
    5)
        MODEL="llama2:13b"
        ;;
    *)
        MODEL="mistral"
        ;;
esac

echo ""
echo "📥 Downloading $MODEL model..."
echo "   (This may take a few minutes depending on your internet speed)"
ollama pull $MODEL

if [ $? -eq 0 ]; then
    echo "✅ Model downloaded successfully!"
else
    echo "❌ Failed to download model"
    exit 1
fi

echo ""
echo "⚙️  Updating .env file..."

# Update .env file
if [ -f .env ]; then
    # Backup existing .env
    cp .env .env.backup
    
    # Update AI_SERVICE_TYPE
    if grep -q "AI_SERVICE_TYPE" .env; then
        sed -i.bak "s/AI_SERVICE_TYPE=.*/AI_SERVICE_TYPE=ollama/" .env
    else
        echo "AI_SERVICE_TYPE=ollama" >> .env
    fi
    
    # Update OLLAMA_MODEL
    if grep -q "OLLAMA_MODEL" .env; then
        sed -i.bak "s/OLLAMA_MODEL=.*/OLLAMA_MODEL=$MODEL/" .env
    else
        echo "OLLAMA_MODEL=$MODEL" >> .env
    fi
    
    # Clean up backup files
    rm -f .env.bak
    
    echo "✅ .env file updated"
    echo "   (Backup saved as .env.backup)"
else
    echo "❌ .env file not found"
    exit 1
fi

echo ""
echo "🧪 Testing the model..."
echo "   Sending test prompt to AI..."

# Test the model
TEST_RESPONSE=$(curl -s http://localhost:11434/api/generate -d "{
  \"model\": \"$MODEL\",
  \"prompt\": \"Say 'Hello, I am ready to help with astrology!' in one short sentence.\",
  \"stream\": false
}" | jq -r '.response' 2>/dev/null)

if [ -n "$TEST_RESPONSE" ]; then
    echo "✅ AI Response: $TEST_RESPONSE"
else
    echo "⚠️  Could not test model, but it should work"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Setup Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📝 Configuration:"
echo "   Model: $MODEL"
echo "   Service: Ollama (Local)"
echo "   URL: http://localhost:11434"
echo ""
echo "🚀 Next Steps:"
echo "   1. Restart your Node.js server:"
echo "      npm run dev"
echo ""
echo "   2. Open your browser:"
echo "      http://localhost:3000"
echo ""
echo "   3. Start chatting! The AI will remember context"
echo ""
echo "💡 Tips:"
echo "   - Ollama runs in background (PID: $OLLAMA_PID)"
echo "   - To stop: kill $OLLAMA_PID"
echo "   - To start again: ollama serve"
echo "   - Change model in .env: OLLAMA_MODEL=$MODEL"
echo ""
echo "📚 For more options, see: AI_SETUP_GUIDE.md"
echo ""
