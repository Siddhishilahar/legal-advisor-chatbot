import React, { useState } from 'react';
import './ChatInput.css';

const ChatInput = ({ onSendMessage, isTyping }) => {
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (message.trim()) {
      setStatus('sending');
      try {
        await onSendMessage(message);
        setStatus('sent');
        setMessage('');
      } catch (error) {
        setStatus('error');
      }
    }
  };

  return (
    <form className="chat-input-container" onSubmit={handleSubmit}>
      <div className="input-wrapper">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          className="chat-input"
        />
        <button type="submit" className="send-button" disabled={!message.trim() || status === 'sending'}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </div>
      {isTyping && (
        <div className="typing-indicator">
          <span>Legal Assistant is typing</span>
          <span></span>
          <span></span>
          <span></span>
        </div>
      )}
    </form>
  );
};

export default ChatInput; 