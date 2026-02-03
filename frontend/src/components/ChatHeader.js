import React from 'react';
import './ChatHeader.css';

const ChatHeader = () => {
  return (
    <div className="chat-header">
      <div className="header-left">
        <div className="logo">
          <span className="logo-icon">⚖️</span>
          <span className="logo-text">Legal Advisor</span>
        </div>
      </div>
      <div className="header-right">
        <div className="user-info">
          <span className="user-status online"></span>
          <span className="user-name">Legal Assistant</span>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader; 