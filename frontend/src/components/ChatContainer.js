import React, { useState } from 'react';
import ChatHeader from './ChatHeader';
import ChatInput from './ChatInput';
import ChatMessage from './ChatMessage';
import legalResponses from './ChatResponses';
import './ChatContainer.css';

const ChatContainer = () => {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = async (text) => {
    // Add user message
    const userMessage = {
      text,
      isUser: true,
      status: 'sent'
    };
    setMessages(prev => [...prev, userMessage]);

    // Find matching response
    const lowerText = text.toLowerCase();
    let response = legalResponses.default;

    // Check for matching keywords
    for (const [key, value] of Object.entries(legalResponses)) {
      if (lowerText.includes(key)) {
        response = value;
        break;
      }
    }

    // Simulate bot typing
    setIsTyping(true);
    setTimeout(() => {
      // Add bot response
      const botMessage = {
        text: response,
        isUser: false,
        status: 'delivered'
      };
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <div className="chat-container">
      <ChatHeader />
      <div className="messages-container">
        {messages.map((message, index) => (
          <ChatMessage
            key={index}
            message={message.text}
            isUser={message.isUser}
            status={message.status}
            isTyping={isTyping && index === messages.length - 1}
          />
        ))}
      </div>
      <ChatInput onSendMessage={handleSendMessage} isTyping={isTyping} />
    </div>
  );
};

export default ChatContainer; 