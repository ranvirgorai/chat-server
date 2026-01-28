# Chat API Contract & Integration Guide

## Base Configuration

```javascript
const API_BASE_URL = 'http://localhost:3000';
const SOCKET_URL = 'http://localhost:3000';
```

---

## REST API Endpoints

### 1. Health Check
**Endpoint:** `GET /api/health`

**Response:**
```json
{
  "status": "ok",
  "message": "Server is running",
  "timestamp": "2026-01-22T10:30:00.000Z"
}
```

---

### 2. Get Messages
**Endpoint:** `GET /api/messages`

**Query Parameters:**
- `room` (optional): string - Filter by room name
- `limit` (optional): number - Number of messages to fetch (default: 50)
- `skip` (optional): number - Number of messages to skip (pagination)

**Example Request:**
```javascript
fetch(`${API_BASE_URL}/api/messages?room=general&limit=50&skip=0`)
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "messages": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "content": "Hello everyone!",
      "sender": "John",
      "room": "general",
      "replyTo": null,
      "timestamp": "2026-01-22T10:30:00.000Z",
      "status": "sent",
      "createdAt": "2026-01-22T10:30:00.000Z",
      "updatedAt": "2026-01-22T10:30:00.000Z"
    }
  ]
}
```

---

### 3. Create Message
**Endpoint:** `POST /api/messages`

**Headers:**
```javascript
{
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "content": "Hello everyone!",
  "sender": "John",
  "room": "general",
  "replyTo": "65a1b2c3d4e5f6g7h8i9j0k1"  // optional - message ID to reply to
}
```

**Example Request:**
```javascript
fetch(`${API_BASE_URL}/api/messages`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    content: 'Hello everyone!',
    sender: 'John',
    room: 'general',
    replyTo: null
  })
})
```

**Success Response:**
```json
{
  "success": true,
  "message": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "content": "Hello everyone!",
    "sender": "John",
    "room": "general",
    "replyTo": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k0",
      "content": "Previous message",
      "sender": "Jane",
      "timestamp": "2026-01-22T10:25:00.000Z"
    },
    "timestamp": "2026-01-22T10:30:00.000Z",
    "status": "sent"
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Content and sender are required"
}
```

---

### 4. Get Single Message
**Endpoint:** `GET /api/messages/:id`

**Example Request:**
```javascript
fetch(`${API_BASE_URL}/api/messages/65a1b2c3d4e5f6g7h8i9j0k1`)
```

**Response:**
```json
{
  "success": true,
  "message": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "content": "Hello everyone!",
    "sender": "John",
    "room": "general",
    "replyTo": null,
    "timestamp": "2026-01-22T10:30:00.000Z",
    "status": "sent"
  }
}
```

---

### 5. Delete Message
**Endpoint:** `DELETE /api/messages/:id`

**Example Request:**
```javascript
fetch(`${API_BASE_URL}/api/messages/65a1b2c3d4e5f6g7h8i9j0k1`, {
  method: 'DELETE'
})
```

**Response:**
```json
{
  "success": true,
  "message": "Message deleted successfully"
}
```

---

## Socket.io Events

### Client to Server Events

#### 1. Join Room
**Event:** `join-room`

**Payload:**
```javascript
socket.emit('join-room', 'general');
```

**Response Event:** `joined-room`
```javascript
socket.on('joined-room', (data) => {
  // data: { room: 'general', socketId: 'abc123...' }
});
```

---

#### 2. Leave Room
**Event:** `leave-room`

**Payload:**
```javascript
socket.emit('leave-room', 'general');
```

---

#### 3. Send Message
**Event:** `send-message`

**Payload:**
```javascript
socket.emit('send-message', {
  content: 'Hello everyone!',
  sender: 'John',
  room: 'general',
  replyTo: '65a1b2c3d4e5f6g7h8i9j0k1' // optional
});
```

**Response Events:**
- `message-sent` - Confirmation to sender
- `new-message` - Broadcasted to all users in room

---

#### 4. Typing Indicator
**Event:** `typing`

**Payload:**
```javascript
socket.emit('typing', {
  sender: 'John',
  room: 'general',
  isTyping: true
});
```

---

#### 5. Mark Message as Read
**Event:** `message-read`

**Payload:**
```javascript
socket.emit('message-read', '65a1b2c3d4e5f6g7h8i9j0k1');
```

---

### Server to Client Events

#### 1. New Message
**Event:** `new-message`

**Payload:**
```javascript
socket.on('new-message', (message) => {
  console.log(message);
  // message: { _id, content, sender, room, replyTo, timestamp, status }
});
```

---

#### 2. Message Sent Confirmation
**Event:** `message-sent`

**Payload:**
```javascript
socket.on('message-sent', (data) => {
  // data: { success: true, message: {...} }
});
```

---

#### 3. User Typing
**Event:** `user-typing`

**Payload:**
```javascript
socket.on('user-typing', (data) => {
  // data: { sender: 'John', isTyping: true }
});
```

---

#### 4. Message Status Updated
**Event:** `message-status-updated`

**Payload:**
```javascript
socket.on('message-status-updated', (data) => {
  // data: { messageId: '65a1b2c3d4e5f6g7h8i9j0k1', status: 'read' }
});
```

---

#### 5. Error
**Event:** `error`

**Payload:**
```javascript
socket.on('error', (error) => {
  // error: { message: 'Error description', error: 'Details' }
});
```

---

## React Integration Examples

### 1. Installation

```bash
npm install socket.io-client axios
```

---

### 2. Chat Service Hook (useChatService.js)

```javascript
import { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';
const SOCKET_URL = 'http://localhost:3000';

export const useChatService = (username, room) => {
  const [messages, setMessages] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionMode, setConnectionMode] = useState('socket'); // 'socket' or 'rest'
  const socketRef = useRef(null);
  const pollingIntervalRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    if (!username || !room) return;

    // Create socket connection
    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    const socket = socketRef.current;

    // Connection events
    socket.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
      setConnectionMode('socket');
      socket.emit('join-room', room);
      stopRestPolling();
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
      setConnectionMode('rest');
      startRestPolling();
    });

    socket.on('connect_error', () => {
      setConnectionMode('rest');
      startRestPolling();
    });

    // Message events
    socket.on('new-message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    socket.on('message-sent', (data) => {
      console.log('Message sent:', data);
    });

    socket.on('user-typing', (data) => {
      console.log('User typing:', data);
      // Handle typing indicator
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    // Load initial messages
    loadMessages();

    // Cleanup
    return () => {
      if (socket) {
        socket.emit('leave-room', room);
        socket.disconnect();
      }
      stopRestPolling();
    };
  }, [username, room]);

  // Load messages via REST
  const loadMessages = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/messages`, {
        params: { room, limit: 50 }
      });
      if (response.data.success) {
        setMessages(response.data.messages);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  // REST API polling fallback
  const startRestPolling = () => {
    if (pollingIntervalRef.current) return;
    
    pollingIntervalRef.current = setInterval(async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/messages`, {
          params: { room, limit: 50 }
        });
        if (response.data.success) {
          setMessages(response.data.messages);
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 2000);
  };

  const stopRestPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  };

  // Send message
  const sendMessage = useCallback(async (content, replyTo = null) => {
    const messageData = {
      content,
      sender: username,
      room,
      replyTo
    };

    if (isConnected && connectionMode === 'socket' && socketRef.current) {
      // Send via socket
      socketRef.current.emit('send-message', messageData);
    } else {
      // Fallback to REST API
      try {
        const response = await axios.post(`${API_BASE_URL}/api/messages`, messageData);
        if (response.data.success) {
          setMessages(prev => [...prev, response.data.message]);
        }
      } catch (error) {
        console.error('Error sending message:', error);
        throw error;
      }
    }
  }, [username, room, isConnected, connectionMode]);

  // Send typing indicator
  const sendTypingIndicator = useCallback((isTyping) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('typing', {
        sender: username,
        room,
        isTyping
      });
    }
  }, [username, room, isConnected]);

  // Mark message as read
  const markAsRead = useCallback((messageId) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('message-read', messageId);
    }
  }, [isConnected]);

  return {
    messages,
    sendMessage,
    sendTypingIndicator,
    markAsRead,
    isConnected,
    connectionMode,
    loadMessages
  };
};
```

---

### 3. Chat Component Example

```javascript
import React, { useState } from 'react';
import { useChatService } from './hooks/useChatService';

const ChatComponent = ({ username, room }) => {
  const [messageInput, setMessageInput] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  
  const {
    messages,
    sendMessage,
    sendTypingIndicator,
    isConnected,
    connectionMode
  } = useChatService(username, room);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    try {
      await sendMessage(messageInput, replyTo?._id);
      setMessageInput('');
      setReplyTo(null);
    } catch (error) {
      alert('Failed to send message');
    }
  };

  const handleTyping = () => {
    sendTypingIndicator(true);
    setTimeout(() => sendTypingIndicator(false), 1000);
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>{room}</h2>
        <span className={`status ${connectionMode}`}>
          {connectionMode === 'socket' ? '🟢 Connected' : '🟠 REST Mode'}
        </span>
      </div>

      <div className="messages">
        {messages.map((msg) => (
          <div
            key={msg._id}
            className={`message ${msg.sender === username ? 'own' : ''}`}
            onClick={() => setReplyTo(msg)}
          >
            {msg.replyTo && (
              <div className="reply-indicator">
                Replying to: {msg.replyTo.content}
              </div>
            )}
            <div className="message-header">
              <strong>{msg.sender}</strong>
              <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
            </div>
            <div className="message-content">{msg.content}</div>
          </div>
        ))}
      </div>

      {replyTo && (
        <div className="reply-preview">
          Replying to: {replyTo.content}
          <button onClick={() => setReplyTo(null)}>×</button>
        </div>
      )}

      <form onSubmit={handleSendMessage} className="input-form">
        <input
          type="text"
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          onInput={handleTyping}
          placeholder="Type a message..."
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default ChatComponent;
```

---

### 4. REST API Service (chatApi.js)

```javascript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

export const chatAPI = {
  // Get messages
  getMessages: async (room, limit = 50, skip = 0) => {
    const response = await axios.get(`${API_BASE_URL}/messages`, {
      params: { room, limit, skip }
    });
    return response.data;
  },

  // Send message
  sendMessage: async (content, sender, room, replyTo = null) => {
    const response = await axios.post(`${API_BASE_URL}/messages`, {
      content,
      sender,
      room,
      replyTo
    });
    return response.data;
  },

  // Get single message
  getMessage: async (id) => {
    const response = await axios.get(`${API_BASE_URL}/messages/${id}`);
    return response.data;
  },

  // Delete message
  deleteMessage: async (id) => {
    const response = await axios.delete(`${API_BASE_URL}/messages/${id}`);
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await axios.get(`${API_BASE_URL}/health`);
    return response.data;
  }
};
```

---

## Error Handling

### REST API Errors

```javascript
try {
  const response = await chatAPI.sendMessage(content, sender, room);
} catch (error) {
  if (error.response) {
    // Server responded with error
    console.error('Server error:', error.response.data);
  } else if (error.request) {
    // Request made but no response
    console.error('Network error');
  } else {
    // Other errors
    console.error('Error:', error.message);
  }
}
```

### Socket.io Error Handling

```javascript
socket.on('error', (error) => {
  console.error('Socket error:', error);
  // Show error to user
  // Fall back to REST API
});

socket.on('connect_error', (error) => {
  console.error('Connection error:', error);
  // Switch to REST mode
});
```

---

## TypeScript Types (Optional)

```typescript
interface Message {
  _id: string;
  content: string;
  sender: string;
  room: string;
  replyTo: Message | null;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  createdAt: string;
  updatedAt: string;
}

interface SendMessagePayload {
  content: string;
  sender: string;
  room: string;
  replyTo?: string | null;
}

interface TypingPayload {
  sender: string;
  room: string;
  isTyping: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}
```

---

## Testing the API

### Using cURL

```bash
# Get messages
curl http://localhost:3000/api/messages?room=general

# Send message
curl -X POST http://localhost:3000/api/messages \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Hello from cURL!",
    "sender": "TestUser",
    "room": "general"
  }'

# Health check
curl http://localhost:3000/api/health
```

### Using Postman

Import these endpoints into Postman for easy testing:
- Base URL: `http://localhost:3000`
- All REST endpoints documented above
- Test Socket.io using Postman's WebSocket feature

---

## Notes

1. **CORS**: The server allows all origins (`*`). Update this for production.
2. **Authentication**: Add JWT or session-based auth for production use.
3. **Rate Limiting**: Implement rate limiting on endpoints.
4. **Message Validation**: Validate message content length and format.
5. **Room Permissions**: Add room access control if needed.
6. **WebSocket Heartbeat**: Monitor connection health with ping/pong.
