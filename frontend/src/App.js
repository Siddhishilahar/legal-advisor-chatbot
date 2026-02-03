import React, { useState, useEffect } from "react";
import ChatHeader from "./components/ChatHeader";
import ChatMessage from "./components/ChatMessage";
import ChatInput from "./components/ChatInput";
import LoginPage from "./components/LoginPage";
import "./App.css";

function App() {
    const [chat, setChat] = useState([]);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isGuest, setIsGuest] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        // Load chat history if user is authenticated
        if (isAuthenticated && currentUser) {
            fetchChatHistory();
        }
    }, [isAuthenticated, currentUser]);

    const fetchChatHistory = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/chat-history/${currentUser.id}`);
            const data = await response.json();
            if (data.messages && data.messages.length > 0) {
                setChat(data.messages.map(msg => ({
                    sender: msg.sender === 'user' ? 'You' : 'Bot',
                    text: msg.text
                })));
            }
        } catch (error) {
            console.error('Error fetching chat history:', error);
        }
    };

    const handleLogin = async (formData) => {
        try {
            const response = await fetch("http://localhost:5000/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await response.json();
            if (response.ok) {
                setCurrentUser(data.user);
                setIsAuthenticated(true);
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    };

    const handleGuestMode = () => {
        setIsGuest(true);
    };

    const sendMessage = async (message) => {
        if (!message.trim()) return;

        const newChat = [...chat, { sender: "You", text: message }];
        setChat(newChat);

        try {
            const response = await fetch("http://localhost:5000/chatbot", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    query: message,
                    userId: currentUser?.id // Include userId if user is authenticated
                }),
            });

            const data = await response.json();
            setChat([...newChat, { sender: "Bot", text: data.response }]);
        } catch (error) {
            setChat([
                ...newChat,
                { sender: "Bot", text: "Error connecting to server." },
            ]);
        }
    };

    if (!isAuthenticated && !isGuest) {
        return <LoginPage onLogin={handleLogin} onGuestMode={handleGuestMode} />;
    }

    return (
        <div className="app-container">
            <div className="chat-container">
                <ChatHeader user={currentUser} isGuest={isGuest} />
                <div className="messages-container">
                    {chat.map((msg, index) => (
                        <ChatMessage
                            key={index}
                            message={msg.text}
                            isUser={msg.sender === "You"}
                        />
                    ))}
                </div>
                <ChatInput onSendMessage={sendMessage} />
            </div>
        </div>
    );
}

export default App;