const axios = require('axios');
const logger = require('../utils/logger');
const Chat = require('../models/Chat');

/**
 * Generate AI response using local or cloud AI service
 * Supports: Ollama (local), OpenAI, Gemini, Claude, or Mock
 */
async function generateResponse(prompt, aiId, userId) {
  try {
    logger.info('🤖 Generating AI response', { 
      prompt: prompt.substring(0, 100) + '...', 
      aiId, 
      userId 
    });

    // Get conversation history for context
    const conversationHistory = await getConversationHistory(userId, aiId);

    // Check AI service type
    const aiServiceType = process.env.AI_SERVICE_TYPE || 'mock';

    switch (aiServiceType.toLowerCase()) {
      case 'ollama':
        return await generateOllamaResponse(prompt, aiId, userId, conversationHistory);
      
      case 'openai':
        return await generateOpenAIResponse(prompt, aiId, userId, conversationHistory);
      
      case 'gemini':
        return await generateGeminiResponse(prompt, aiId, userId, conversationHistory);
      
      case 'mock':
      default:
        return await generateMockResponse(prompt, aiId);
    }

  } catch (error) {
    logger.error('AI service error:', {
      error: error.message,
      aiId,
      userId
    });
    
    // Fallback to mock response on error
    if (process.env.NODE_ENV === 'development') {
      logger.warn('Falling back to mock response due to AI service error');
      return generateMockResponse(prompt, aiId);
    }
    
    throw new Error('Failed to generate AI response');
  }
}

/**
 * Get conversation history for context learning
 */
async function getConversationHistory(userId, aiId, limit = 5) {
  try {
    const history = await Chat.find({
      user_id: userId,
      ai_id: aiId,
      status: 'completed'
    })
    .sort({ created_at: -1 })
    .limit(limit)
    .select('prompt response created_at');

    return history.reverse(); // Oldest first for context
  } catch (error) {
    logger.warn('Could not fetch conversation history:', error.message);
    return [];
  }
}

/**
 * Generate response using Ollama (Local LLM)
 * Install: https://ollama.ai
 * Models: llama2, mistral, gemma, etc.
 */
async function generateOllamaResponse(prompt, aiId, userId, history) {
  try {
    const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
    const model = process.env.OLLAMA_MODEL || 'llama2';

    // Build context-aware messages
    const messages = [
      {
        role: 'system',
        content: getAstrologerSystemPrompt(aiId)
      }
    ];

    // Add conversation history for context learning
    history.forEach(chat => {
      messages.push(
        { role: 'user', content: chat.prompt },
        { role: 'assistant', content: chat.response }
      );
    });

    // Add current prompt
    messages.push({ role: 'user', content: prompt });

    logger.info('🔮 Calling Ollama API', { model, historyCount: history.length });

    const response = await axios.post(
      `${ollamaUrl}/api/chat`,
      {
        model: model,
        messages: messages,
        stream: false,
        options: {
          temperature: 0.8,
          top_p: 0.9,
          num_predict: 500
        }
      },
      {
        timeout: 60000 // 60 second timeout for local processing
      }
    );

    const aiText = response.data.message.content;

    logger.info('✅ Ollama response generated', { 
      aiId, 
      userId,
      responseLength: aiText.length,
      model: model
    });

    return {
      text: aiText,
      model: model,
      tokens: 0,
      service: 'ollama'
    };

  } catch (error) {
    logger.error('Ollama API error:', error.message);
    throw new Error('Ollama service unavailable. Make sure Ollama is running: ollama serve');
  }
}

/**
 * Generate response using OpenAI API
 */
async function generateOpenAIResponse(prompt, aiId, userId, history) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY not configured');
    }

    const messages = [
      {
        role: 'system',
        content: getAstrologerSystemPrompt(aiId)
      }
    ];

    // Add history for context
    history.forEach(chat => {
      messages.push(
        { role: 'user', content: chat.prompt },
        { role: 'assistant', content: chat.response }
      );
    });

    messages.push({ role: 'user', content: prompt });

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: messages,
        temperature: 0.7,
        max_tokens: 500
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    const aiText = response.data.choices[0].message.content;

    return {
      text: aiText,
      model: 'gpt-3.5-turbo',
      tokens: response.data.usage?.total_tokens || 0,
      service: 'openai'
    };

  } catch (error) {
    logger.error('OpenAI API error:', error.message);
    throw error;
  }
}

/**
 * Generate response using Google Gemini API (Free tier available)
 */
async function generateGeminiResponse(prompt, aiId, userId, history) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY not configured');
    }

    // Build context with history
    let contextPrompt = getAstrologerSystemPrompt(aiId) + '\n\n';
    
    if (history.length > 0) {
      contextPrompt += 'Previous conversation:\n';
      history.forEach(chat => {
        contextPrompt += `User: ${chat.prompt}\nAssistant: ${chat.response}\n\n`;
      });
    }
    
    contextPrompt += `Current question: ${prompt}`;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{
            text: contextPrompt
          }]
        }],
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 500
        }
      },
      {
        timeout: 30000
      }
    );

    const aiText = response.data.candidates[0].content.parts[0].text;

    return {
      text: aiText,
      model: 'gemini-pro',
      tokens: 0,
      service: 'gemini'
    };

  } catch (error) {
    logger.error('Gemini API error:', error.message);
    throw error;
  }
}

/**
 * Get system prompt for astrologer personality
 */
function getAstrologerSystemPrompt(aiId) {
  const astrologers = {
    1: 'You are Master Ravi, a wise and experienced Vedic astrologer with 30+ years of practice. You specialize in birth charts, planetary positions, and life predictions. Your responses are warm, insightful, and grounded in traditional astrological wisdom.',
    2: 'You are Guru Priya, an intuitive astrologer specializing in relationship compatibility and career guidance. You combine traditional astrology with modern psychology. Your tone is compassionate and encouraging.',
    3: 'You are Dr. Sharma, a scientific astrologer who bridges ancient wisdom with modern astronomy. You provide detailed explanations and practical advice. Your approach is analytical yet spiritual.'
  };

  return astrologers[aiId] || astrologers[1];
}

/**
 * Generate mock AI response (for testing)
 */
async function generateMockResponse(prompt, aiId) {
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  const luckyNumber = Math.floor(Math.random() * 10) + 1;
  const zodiacSigns = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 
                       'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const randomZodiac = zodiacSigns[Math.floor(Math.random() * zodiacSigns.length)];

  const mockResponses = [
    `🌟 Based on your astrological chart and the current planetary positions, I sense great potential in your question: "${prompt}". Your lucky number today is ${luckyNumber}. The stars align in your favor, especially for ${randomZodiac} energy.`,
    
    `✨ Greetings! I'm AI Astrologer #${aiId}. Regarding "${prompt}" - the celestial bodies suggest this is an auspicious time. Your cosmic vibration resonates with the number ${luckyNumber}. Trust your intuition and embrace positive energy.`,
    
    `🔮 The universe has heard your query: "${prompt}". As your AI Astrologer, I see favorable alignments. The number ${luckyNumber} holds special significance for you. ${randomZodiac} influences are strong today.`,
    
    `⭐ Thank you for consulting with me about "${prompt}". The astral plane reveals that ${luckyNumber} is your power number. The energies of ${randomZodiac} surround you, bringing clarity and wisdom.`
  ];

  const mockResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];

  logger.info('✅ Mock AI response generated', { 
    aiId,
    responseLength: mockResponse.length
  });

  return {
    text: mockResponse,
    model: 'mock-ai',
    tokens: 0
  };
}

module.exports = {
  generateResponse
};
