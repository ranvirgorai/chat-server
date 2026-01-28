const Message = require('../models/Message');

// Get messages with pagination and optional room filter
exports.getMessages = async (req, res) => {
  try {
    const { room, limit = 50, skip = 0 } = req.query;
    
    const query = room ? { room } : {};
    
    const messages = await Message.find(query)
      .populate('replyTo', 'content sender timestamp')
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    
    res.json({
      success: true,
      count: messages.length,
      messages: messages.reverse() // Return in chronological order
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching messages',
      error: error.message
    });
  }
};

// Create a new message
exports.createMessage = async (req, res) => {
  try {
    const { content, sender, room, replyTo } = req.body;
    
    if (!content || !sender) {
      return res.status(400).json({
        success: false,
        message: 'Content and sender are required'
      });
    }
    
    // Validate replyTo message exists if provided
    if (replyTo) {
      const parentMessage = await Message.findById(replyTo);
      if (!parentMessage) {
        return res.status(404).json({
          success: false,
          message: 'Reply-to message not found'
        });
      }
    }
    
    const message = await Message.create({
      content,
      sender,
      room: room || 'general',
      replyTo: replyTo || null
    });
    
    // Populate the replyTo field before sending response
    await message.populate('replyTo', 'content sender timestamp');
    
    res.status(201).json({
      success: true,
      message: message
    });
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating message',
      error: error.message
    });
  }
};

// Get a single message by ID
exports.getMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id)
      .populate('replyTo', 'content sender timestamp');
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }
    
    res.json({
      success: true,
      message
    });
  } catch (error) {
    console.error('Error fetching message:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching message',
      error: error.message
    });
  }
};

// Delete a message
exports.deleteMessage = async (req, res) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting message',
      error: error.message
    });
  }
};
