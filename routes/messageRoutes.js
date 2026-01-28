const express = require('express');
const router = express.Router();
const {
  getMessages,
  createMessage,
  getMessage,
  deleteMessage
} = require('../controllers/messageController');

// GET /api/messages - Get all messages with optional filters
router.get('/', getMessages);

// POST /api/messages - Create a new message
router.post('/', createMessage);

// GET /api/messages/:id - Get a specific message
router.get('/:id', getMessage);

// DELETE /api/messages/:id - Delete a message
router.delete('/:id', deleteMessage);

module.exports = router;
