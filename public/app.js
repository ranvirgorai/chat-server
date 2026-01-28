// Configuration
const API_URL = window.location.origin;
let socket = null;
let username = '';
let room = 'general';
let isConnected = false;
let useRestFallback = false;
let replyToMessage = null;
let typingTimeout = null;

// Initialize socket connection
function initializeSocket() {
    try {
        socket = io(API_URL, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5
        });

        socket.on('connect', () => {
            console.log('Socket connected');
            isConnected = true;
            useRestFallback = false;
            updateConnectionStatus('connected');
            
            // Rejoin room on reconnection
            if (room) {
                socket.emit('join-room', room);
            }
        });

        socket.on('disconnect', () => {
            console.log('Socket disconnected, falling back to REST API');
            isConnected = false;
            useRestFallback = true;
            updateConnectionStatus('rest');
            
            // Start polling for new messages
            startRestPolling();
        });

        socket.on('new-message', (message) => {
            displayMessage(message);
        });

        socket.on('message-sent', (data) => {
            console.log('Message sent successfully:', data);
        });

        socket.on('user-typing', (data) => {
            if (data.sender !== username) {
                showTypingIndicator(data.sender, data.isTyping);
            }
        });

        socket.on('joined-room', (data) => {
            console.log('Joined room:', data.room);
        });

        socket.on('error', (error) => {
            console.error('Socket error:', error);
            alert('Error: ' + error.message);
        });

        socket.on('connect_error', (error) => {
            console.error('Connection error:', error);
            useRestFallback = true;
            updateConnectionStatus('rest');
        });

    } catch (error) {
        console.error('Failed to initialize socket:', error);
        useRestFallback = true;
        updateConnectionStatus('rest');
    }
}

// REST API polling for fallback
let pollingInterval = null;
let lastMessageId = null;

function startRestPolling() {
    if (pollingInterval) return;
    
    pollingInterval = setInterval(async () => {
        try {
            const response = await fetch(`${API_URL}/api/messages?room=${room}&limit=50`);
            const data = await response.json();
            
            if (data.success && data.messages.length > 0) {
                // Only display new messages
                data.messages.forEach(message => {
                    if (!lastMessageId || message._id !== lastMessageId) {
                        displayMessage(message, true);
                    }
                });
                lastMessageId = data.messages[data.messages.length - 1]._id;
            }
        } catch (error) {
            console.error('Polling error:', error);
        }
    }, 2000); // Poll every 2 seconds
}

function stopRestPolling() {
    if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
    }
}

// Join chat
function joinChat() {
    const usernameInput = document.getElementById('usernameInput');
    const roomSelect = document.getElementById('roomSelect');
    
    username = usernameInput.value.trim();
    room = roomSelect.value;
    
    if (!username) {
        alert('Please enter a username');
        return;
    }
    
    // Initialize socket
    initializeSocket();
    
    // Show chat interface
    document.getElementById('userSetup').style.display = 'none';
    document.getElementById('chatContainer').classList.add('active');
    
    // Load initial messages
    loadMessages();
    
    // Join room via socket if connected
    if (socket && isConnected) {
        socket.emit('join-room', room);
    }
}

// Load messages
async function loadMessages() {
    try {
        const response = await fetch(`${API_URL}/api/messages?room=${room}&limit=50`);
        const data = await response.json();
        
        if (data.success) {
            const messagesContainer = document.getElementById('messages');
            messagesContainer.innerHTML = '';
            
            data.messages.forEach(message => {
                displayMessage(message, true);
            });
            
            if (data.messages.length > 0) {
                lastMessageId = data.messages[data.messages.length - 1]._id;
            }
        }
    } catch (error) {
        console.error('Error loading messages:', error);
    }
}

// Send message
async function sendMessage() {
    const input = document.getElementById('messageInput');
    const content = input.value.trim();
    
    if (!content) return;
    
    const messageData = {
        content,
        sender: username,
        room,
        replyTo: replyToMessage ? replyToMessage._id : null
    };
    
    // Try socket first if connected
    if (socket && isConnected && !useRestFallback) {
        socket.emit('send-message', messageData);
    } else {
        // Fallback to REST API
        try {
            const response = await fetch(`${API_URL}/api/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(messageData)
            });
            
            const data = await response.json();
            
            if (data.success) {
                displayMessage(data.message);
            } else {
                alert('Failed to send message: ' + data.message);
            }
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message');
        }
    }
    
    input.value = '';
    cancelReply();
}

// Display message
function displayMessage(message, skipIfExists = false) {
    const messagesContainer = document.getElementById('messages');
    
    // Check if message already exists (avoid duplicates)
    if (skipIfExists && document.querySelector(`[data-message-id="${message._id}"]`)) {
        return;
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${message.sender === username ? 'own' : ''}`;
    messageDiv.setAttribute('data-message-id', message._id);
    messageDiv.onclick = () => setReplyTo(message);
    
    let replyHtml = '';
    if (message.replyTo) {
        replyHtml = `
            <div class="reply-indicator">
                <strong>${message.replyTo.sender}:</strong> ${message.replyTo.content}
            </div>
        `;
    }
    
    const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    messageDiv.innerHTML = `
        <div class="message-header">
            <span class="message-sender">${message.sender}</span>
            <span class="message-time">${time}</span>
        </div>
        ${replyHtml}
        <div class="message-content">${escapeHtml(message.content)}</div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Set reply to message
function setReplyTo(message) {
    replyToMessage = message;
    const replyPreview = document.getElementById('replyPreview');
    const replyPreviewText = document.getElementById('replyPreviewText');
    
    replyPreviewText.innerHTML = `
        <strong>Replying to ${message.sender}:</strong><br>
        ${escapeHtml(message.content)}
    `;
    
    replyPreview.classList.add('active');
    document.getElementById('messageInput').focus();
}

// Cancel reply
function cancelReply() {
    replyToMessage = null;
    document.getElementById('replyPreview').classList.remove('active');
}

// Handle typing indicator
function handleTyping() {
    if (!socket || !isConnected) return;
    
    socket.emit('typing', { sender: username, room, isTyping: true });
    
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        socket.emit('typing', { sender: username, room, isTyping: false });
    }, 1000);
}

// Show typing indicator
function showTypingIndicator(sender, isTyping) {
    const typingIndicator = document.getElementById('typingIndicator');
    
    if (isTyping) {
        typingIndicator.textContent = `${sender} is typing...`;
        typingIndicator.classList.add('active');
    } else {
        typingIndicator.classList.remove('active');
    }
}

// Update connection status
function updateConnectionStatus(status) {
    const statusElement = document.getElementById('connectionStatus');
    
    switch (status) {
        case 'connected':
            statusElement.textContent = 'Connected (WebSocket)';
            statusElement.className = 'connection-status status-connected';
            stopRestPolling();
            break;
        case 'rest':
            statusElement.textContent = 'Connected (REST API)';
            statusElement.className = 'connection-status status-rest';
            break;
        case 'disconnected':
            statusElement.textContent = 'Disconnected';
            statusElement.className = 'connection-status status-disconnected';
            break;
    }
}

// Handle key press
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (socket) {
        socket.disconnect();
    }
    stopRestPolling();
});
