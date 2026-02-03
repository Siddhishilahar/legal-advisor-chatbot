import React, { useState, useEffect } from 'react';
import ChatMessage from './ChatMessage';

const ChatResponses = ({ messages, onNewMessage }) => {
  const [botTyping, setBotTyping] = useState(false);
  const [currentMessage, setCurrentMessage] = useState('');

  // Predefined legal responses
  const legalResponses = {
    // Greetings
    'hello': 'Hello! I am your Legal Assistant. How can I help you with your legal questions today?',
    'hi': 'Hi there! I\'m here to assist you with legal matters. What would you like to know?',
    
    // Legal Topics
    'contract': 'A contract is a legally binding agreement between two or more parties. It must include:\n- Offer and acceptance\n- Consideration\n- Legal capacity\n- Legal purpose\n\nWould you like to know more about any specific aspect of contracts?',
    'property': 'Property law deals with the ownership and use of real estate and personal property. Key areas include:\n- Buying and selling property\n- Landlord-tenant relationships\n- Property rights\n- Zoning laws\n\nWhat specific property law question do you have?',
    'family': 'Family law covers matters such as:\n- Marriage and divorce\n- Child custody and support\n- Adoption\n- Domestic partnerships\n\nWhich family law topic would you like to discuss?',
    'criminal': 'Criminal law involves:\n- Criminal offenses and penalties\n- Rights of the accused\n- Criminal procedure\n- Sentencing guidelines\n\nWhat specific criminal law question do you have?',
    'employment': 'Employment law includes:\n- Workplace rights\n- Discrimination laws\n- Wage and hour laws\n- Workplace safety\n\nWhat employment law topic would you like to know more about?',
    
    // Common Questions
    'rights': 'Your legal rights depend on the specific situation. Could you please provide more details about your case?',
    'court': 'Court procedures vary by jurisdiction and case type. Would you like information about:\n- Filing a case\n- Court appearances\n- Legal representation\n- Court fees',
    'document': 'Legal documents must be properly drafted and executed. Common documents include:\n- Contracts\n- Wills\n- Power of attorney\n- Court filings\n\nWhich type of document do you need help with?',
    
    // Help and Navigation
    'help': 'I can help you with various legal topics including:\n- Contract Law\n- Property Law\n- Family Law\n- Criminal Law\n- Employment Law\n\nWhat specific area would you like to know more about?',
    'topics': 'Here are the main legal topics I can assist with:\n1. Contract Law\n2. Property Law\n3. Family Law\n4. Criminal Law\n5. Employment Law\n\nWhich topic interests you?',
    
    // Closing
    'bye': 'Thank you for using our legal assistant. If you have more questions, feel free to ask anytime. Have a great day!',
    'thanks': 'You\'re welcome! Feel free to ask if you have any other legal questions.',
    
    // Default
    'default': 'I understand you\'re seeking legal information. Could you please provide more details about your specific situation? This will help me give you more accurate and relevant advice.'
  };

  const getBotResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Check for specific keywords
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return legalResponses.hello;
    } else if (lowerMessage.includes('help')) {
      return legalResponses.help;
    } else if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
      return legalResponses.bye;
    } else {
      return legalResponses.default;
    }
  };

  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.isUser) {
        setBotTyping(true);
        const response = getBotResponse(lastMessage.text);
        
        // Simulate bot thinking and typing
        setTimeout(() => {
          setCurrentMessage(response);
          onNewMessage({
            text: response,
            isUser: false,
            status: 'delivered'
          });
          setBotTyping(false);
        }, 1000); // 1 second thinking time
      }
    }
  }, [messages]);

  return (
    <div className="chat-responses">
      {messages.map((message, index) => (
        <ChatMessage
          key={index}
          message={message.text}
          isUser={message.isUser}
          status={message.status}
          isTyping={botTyping && index === messages.length - 1}
        />
      ))}
    </div>
  );
};

export default ChatResponses; 