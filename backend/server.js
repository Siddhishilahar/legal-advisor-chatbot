const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const Fuse = require('fuse.js'); // Add fuse.js for fuzzy matching

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 90000,
    })
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('MongoDB Connection Error:', err.message));

// Models
const User = require('./models/User');
const Chat = require('./models/Chat');

// Health check route
app.get('/api/health', async (req, res) => {
    try {
        // Test database connection
        const dbState = mongoose.connection.readyState;
        const dbStatus = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting'
        };
        
        res.json({
            status: 'Server is running',
            database: dbStatus[dbState],
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            status: 'Error',
            error: error.message
        });
    }
});

// Route to register user
app.post("/api/register", async(req, res) => {
    try {
        console.log("Registration request received:", req.body);
        
        const { username, password } = req.body;

        // Input validation
        if (!username || !password) {
            console.log("Missing username or password");
            return res.status(400).json({ message: "Username and password are required" });
        }

        if (typeof username !== 'string' || typeof password !== 'string') {
            console.log("Invalid data types for username or password");
            return res.status(400).json({ message: "Username and password must be strings" });
        }

        if (username.length < 3) {
            console.log("Username too short:", username.length);
            return res.status(400).json({ message: "Username must be at least 3 characters long" });
        }

        if (password.length < 6) {
            console.log("Password too short:", password.length);
            return res.status(400).json({ message: "Password must be at least 6 characters long" });
        }

        // Check if user already exists
        console.log("Checking if user exists:", username);
        const existingUser = await User.findOne({ username: username.toLowerCase().trim() });
        if (existingUser) {
            console.log("User already exists:", username);
            return res.status(400).json({ message: "Username already exists" });
        }

        // Hash password
        console.log("Hashing password...");
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create new user
        console.log("Creating new user...");
        const newUser = new User({ 
            username: username.toLowerCase().trim(), 
            password: hashedPassword 
        });

        console.log("Saving user to database...");
        await newUser.save();
        
        console.log("User registered successfully:", username);
        res.status(201).json({ message: "User registered successfully" });
        
    } catch (err) {
        console.error("Detailed registration error:", {
            message: err.message,
            stack: err.stack,
            name: err.name,
            code: err.code
        });
        
        // Handle specific MongoDB errors
        if (err.code === 11000) {
            return res.status(400).json({ message: "Username already exists" });
        }
        
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ message: errors.join(', ') });
        }
        
        res.status(500).json({ 
            message: "Server error during registration", 
            error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
        });
    }
});

// Route to login user
app.post("/api/login", async(req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: "Username and password are required" });
        }

        // Find user by username
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // Check password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        res.status(200).json({ 
            message: "Login successful",
            user: {
                id: user._id,
                username: user.username
            }
        });
    } catch (err) {
        console.error("Login error:", err.message);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// Predefined responses
const predefined_responses = require('./chatResponses');

// Initialize Fuse.js with predefined responses
const options = {
    includeScore: true,
    threshold: 0.3, // Adjust threshold for fuzziness (lower is more strict)
    keys: ['query'] // Keys to search within (you can add more keys if needed)
};

const fuse = new Fuse(Object.keys(predefined_responses).map(key => ({ query: key, response: predefined_responses[key] })), options);

// ✅ Chatbot route
app.post("/chatbot", async (req, res) => {
    try {
        const { query, userId } = req.body;

        if (!query) {
            return res.status(400).json({ response: "Please provide a valid query." });
        }

        const lowerQuery = query.toLowerCase().trim();

        // Use fuzzy search to find the best match
        const results = fuse.search(lowerQuery);
        let botResponse = "I'm sorry, I don't have an answer for that legal query yet.";
        
        if (results.length > 0) {
            botResponse = results[0].item.response;
        }

        // Save the chat interaction if userId is provided
        if (userId) {
            const chat = await Chat.findOne({ userId });
            
            if (chat) {
                // Update existing chat
                chat.messages.push(
                    { sender: 'user', text: query },
                    { sender: 'bot', text: botResponse }
                );
                await chat.save();
            } else {
                // Create new chat
                const newChat = new Chat({
                    userId,
                    messages: [
                        { sender: 'user', text: query },
                        { sender: 'bot', text: botResponse }
                    ]
                });
                await newChat.save();
            }
        }

        return res.json({ response: botResponse });
    } catch (error) {
        console.error('Chat error:', error);
        return res.status(500).json({ response: "An error occurred while processing your request." });
    }
});

// Get chat history for a user
app.get("/api/chat-history/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        const chat = await Chat.findOne({ userId });
        
        if (!chat) {
            return res.json({ messages: [] });
        }

        res.json({ messages: chat.messages });
    } catch (error) {
        console.error('Error fetching chat history:', error);
        res.status(500).json({ message: "Error fetching chat history" });
    }
});

// ✅ Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});