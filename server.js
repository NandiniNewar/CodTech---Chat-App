// server.js - Socket.IO Server for Real-Time Chat
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Serve static files (your HTML file)
app.use(express.static(path.join(__dirname, 'public')));

// Store active users and messages
let onlineUsers = [];
let chatMessages = [];

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // User joins chat
    socket.on('user_join', (data) => {
        const { username } = data;
        
        // Store user info in socket
        socket.username = username;
        
        // Add user to online users if not already present
        if (!onlineUsers.includes(username)) {
            onlineUsers.push(username);
        }
        
        // Clear chat messages when new user joins (as per requirement)
        chatMessages = [];
        
        // Notify all clients about new user and clear chat
        io.emit('user_joined', {
            username: username,
            onlineUsers: onlineUsers
        });
        
        // Clear chat for all users
        io.emit('chat_cleared');
        
        console.log(`${username} joined the chat`);
    });

    // Handle new message
    socket.on('send_message', (message) => {
        // Add message to chat history
        chatMessages.push(message);
        
        // Broadcast message to all connected clients
        io.emit('new_message', message);
        
        console.log(`Message from ${message.username}: ${message.text}`);
    });

    // Handle typing indicator
    socket.on('typing', (data) => {
        // Broadcast typing indicator to all other clients
        socket.broadcast.emit('user_typing', data);
    });

    // Handle stop typing
    socket.on('stop_typing', (data) => {
        // Broadcast stop typing to all other clients
        socket.broadcast.emit('user_stopped_typing', data);
    });

    // Handle user disconnect
    socket.on('disconnect', () => {
        if (socket.username) {
            // Remove user from online users
            onlineUsers = onlineUsers.filter(user => user !== socket.username);
            
            // Notify all clients about user leaving
            io.emit('user_left', {
                username: socket.username,
                onlineUsers: onlineUsers
            });
            
            console.log(`${socket.username} left the chat`);
        }
        
        console.log('Client disconnected:', socket.id);
    });

    // Send current online users to newly connected client
    socket.emit('online_users', onlineUsers);
    
    // Send chat history to newly connected client
    chatMessages.forEach(message => {
        socket.emit('new_message', message);
    });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Socket.IO server running on port ${PORT}`);
    console.log(`📁 Serving static files from 'public' directory`);
    console.log(`🌐 Open http://localhost:${PORT} in your browser`);
});

// Handle server shutdown gracefully
process.on('SIGINT', () => {
    console.log('\n🛑 Server is shutting down...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});

// Error handling
server.on('error', (error) => {
    console.error('❌ Server error:', error);
});

// Log server info
console.log('=================================');
console.log('🚀 Socket.IO Real-Time Chat Server');
console.log('=================================');
console.log('Features:');
console.log('✅ Real-time messaging');
console.log('✅ User join/leave notifications');
console.log('✅ Online users tracking');
console.log('✅ Typing indicators');
console.log('✅ Chat history clearing on new user join');
console.log('✅ Cross-origin resource sharing (CORS)');
console.log('=================================');