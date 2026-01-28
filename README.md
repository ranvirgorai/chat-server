# Chat Application with Socket.io and REST API Fallback

A real-time chat application built with Node.js, Express, Socket.io, and MongoDB. Features WebSocket communication with automatic fallback to REST API when socket connection is lost.

## Features

- **Real-time messaging** using Socket.io
- **REST API fallback** when WebSocket connection fails
- **Reply to messages** functionality
- **Multiple chat rooms** support
- **Typing indicators**
- **Message persistence** with MongoDB
- **Message status tracking** (sent, delivered, read)
- **Responsive UI** with modern design

## Technologies Used

- **Backend:**
  - Node.js
  - Express.js
  - Socket.io
  - MongoDB with Mongoose
  - CORS support
  - dotenv for environment variables

- **Frontend:**
  - HTML5
  - CSS3
  - Vanilla JavaScript
  - Socket.io client

## Project Structure

```
node-socket-mongo/
├── config/
│   └── database.js          # MongoDB connection configuration
├── controllers/
│   └── messageController.js # Message CRUD operations
├── models/
│   └── Message.js           # Message schema with reply-to support
├── routes/
│   └── messageRoutes.js     # REST API routes
├── public/
│   ├── index.html          # Chat interface
│   └── app.js              # Client-side logic with fallback
├── server.js               # Main server file
├── .env                    # Environment variables
├── .env.example            # Example environment variables
├── .gitignore             # Git ignore rules
└── package.json           # Dependencies and scripts
```

## Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd node-socket-mongo
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up MongoDB:**
   - Install MongoDB locally or use MongoDB Atlas
   - Update the `.env` file with your MongoDB connection string

4. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set your MongoDB URI:
   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/chatapp
   NODE_ENV=development
   ```

## Usage

1. **Start the server:**
   ```bash
   # Development mode with auto-restart
   npm run dev

   # Production mode
   npm start
   ```

2. **Open the application:**
   - Navigate to `http://localhost:3000` in your browser
   - Enter a username and select a room
   - Start chatting!

3. **Test the fallback mechanism:**
   - Open the browser console
   - Disconnect the WebSocket (the app will automatically fall back to REST API polling)
   - Messages will continue to work via REST API

## API Endpoints

### REST API

- **GET** `/api/health` - Health check endpoint
- **GET** `/api/messages` - Get messages
  - Query params: `room`, `limit`, `skip`
- **POST** `/api/messages` - Create a new message
  - Body: `{ content, sender, room, replyTo }`
- **GET** `/api/messages/:id` - Get a specific message
- **DELETE** `/api/messages/:id` - Delete a message

### Socket.io Events

**Client → Server:**
- `join-room` - Join a chat room
- `leave-room` - Leave a chat room
- `send-message` - Send a new message
- `typing` - Emit typing indicator
- `message-read` - Mark message as read

**Server → Client:**
- `new-message` - Receive a new message
- `message-sent` - Confirmation of sent message
- `user-typing` - Someone is typing
- `joined-room` - Successfully joined room
- `message-status-updated` - Message status changed
- `error` - Error notification

## Message Schema

```javascript
{
  content: String,      // Message content
  sender: String,       // Username of sender
  room: String,         // Chat room (default: 'general')
  replyTo: ObjectId,    // Reference to parent message
  timestamp: Date,      // Message timestamp
  status: String        // 'sent', 'delivered', 'read'
}
```

## Features in Detail

### Reply to Messages
Click on any message to reply to it. The reply reference will be shown in your message.

### Automatic Fallback
When the WebSocket connection is lost, the app automatically:
1. Switches to REST API mode
2. Polls for new messages every 2 seconds
3. Sends messages via POST requests
4. Updates connection status indicator

### Multiple Rooms
Switch between different chat rooms (General, Tech, Random) or extend to create custom rooms.

### Typing Indicators
See when other users are typing in real-time (Socket.io only).

## Development

- **Hot reload:** Use `npm run dev` for development with nodemon
- **Logs:** Check console for connection status and errors
- **Database:** MongoDB stores all messages persistently

## Future Enhancements

- User authentication and authorization
- Private messaging
- File/image sharing
- Message editing and deletion
- Read receipts
- User online/offline status
- Message search functionality
- Emoji support
- Push notifications

## License

ISC

## Contributing

Feel free to submit issues and pull requests!
