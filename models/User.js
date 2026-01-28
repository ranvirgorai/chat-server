const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  user_id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  free_chats_remaining: {
    type: Number,
    default: 5
  },
  signup_free_remaining: {
    type: Number,
    default: 3
  },
  paid_chats_remaining: {
    type: Number,
    default: 0
  },
  wallet_balance_paise: {
    type: Number,
    default: 0
  },
  last_chat_at: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Create user if doesn't exist
userSchema.statics.findOrCreate = async function(userId) {
  let user = await this.findOne({ user_id: userId });
  
  if (!user) {
    user = await this.create({
      user_id: userId,
      free_chats_remaining: 5,
      signup_free_remaining: 3,
      paid_chats_remaining: 10 // Default for testing
    });
  }
  
  return user;
};

module.exports = mongoose.model('User', userSchema);
