const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  chat_id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  client_request_id: {
    type: String,
    required: true,
    index: true
  },
  user_id: {
    type: String,
    required: true,
    index: true
  },
  ai_id: {
    type: Number,
    required: true,
    index: true
  },
  session_id: {
    type: String,
    required: true,
    index: true
  },
  prompt: {
    type: String,
    required: true
  },
  response: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  type: {
    type: String,
    enum: ['FREE', 'PAID'],
    required: true
  },
  is_private: {
    type: Boolean,
    default: false
  },
  created_at: {
    type: Date,
    default: Date.now,
    index: true
  },
  completed_at: {
    type: Date,
    default: null
  },
  error_message: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
chatSchema.index({ user_id: 1, ai_id: 1, created_at: -1 });
chatSchema.index({ session_id: 1, created_at: -1 });
chatSchema.index({ status: 1, created_at: -1 });

module.exports = mongoose.model('Chat', chatSchema);
