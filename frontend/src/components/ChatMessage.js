import React, { useState, useEffect } from 'react';
import './ChatMessage.css';

const ChatMessage = ({ message, isUser, status, isTyping }) => {
  const [isThinking, setIsThinking] = useState(false);
  const [displayedMessage, setDisplayedMessage] = useState('');
  const [isTypingComplete, setIsTypingComplete] = useState(false);

  useEffect(() => {
    if (!isUser && message) {
      setIsThinking(true);
      const thinkingTimer = setTimeout(() => {
        setIsThinking(false);
        typeMessage(message);
      }, 1000); // Changed from 2000ms to 1000ms (1 second)

      return () => clearTimeout(thinkingTimer);
    }
  }, [message, isUser]);

  const typeMessage = (text) => {
    let currentText = '';
    const typingInterval = setInterval(() => {
      if (currentText.length < text.length) {
        currentText = text.substring(0, currentText.length + 1);
        setDisplayedMessage(currentText);
      } else {
        clearInterval(typingInterval);
        setIsTypingComplete(true);
      }
    }, 15); // Changed from 30ms to 15ms for faster typing

    return () => clearInterval(typingInterval);
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'sending':
        return '🕒';
      case 'sent':
        return '✓';
      case 'delivered':
        return '✓✓';
      case 'read':
        return '✓✓';
      case 'error':
        return '⚠️';
      default:
        return null;
    }
  };

  return (
    <div className={`message-container ${isUser ? 'user' : 'bot'}`}>
      <div className="message-content">
        <div className="message-sender">
          {isUser ? 'You' : 'Legal Assistant'}
        </div>
        {isUser ? (
          <div className="message-text">
            {message}
          </div>
        ) : (
          <>
            {isThinking ? (
              <div className="thinking-indicator">
                <span>Thinking</span>
                <div className="thinking-dots">
                  <div className="thinking-dot"></div>
                  <div className="thinking-dot"></div>
                  <div className="thinking-dot"></div>
                </div>
              </div>
            ) : (
              <div className="message-text">
                {displayedMessage}
              </div>
            )}
          </>
        )}
        <div className="message-time">
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {isUser && status && (
            <span className={`message-status ${status}`}>
              {getStatusIcon()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage; 