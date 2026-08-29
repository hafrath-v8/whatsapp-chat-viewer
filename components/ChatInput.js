
import React, { useState } from 'react';

export default function ChatInput({ onSendMessage }) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message);
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="chat-input-container">
      <div className="input-actions">
        <button className="input-action-btn" title="Emoji">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <path d="M8 14C8.5 15.5 10 16.5 12 16.5C14 16.5 15.5 15.5 16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="9" cy="10" r="1" fill="currentColor"/>
            <circle cx="15" cy="10" r="1" fill="currentColor"/>
          </svg>
        </button>
        
        <button className="input-action-btn" title="Attach">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M21.44 11.05L12.25 20.24C11.1242 21.3658 9.59723 21.9983 8.00503 21.9983C6.41283 21.9983 4.88584 21.3658 3.76001 20.24C2.63418 19.1141 2.00166 17.5872 2.00166 15.995C2.00166 14.4028 2.63418 12.8758 3.76001 11.75L12.95 2.56C13.7006 1.80944 14.7185 1.38779 15.78 1.38779C16.8415 1.38779 17.8594 1.80944 18.61 2.56C19.3606 3.31057 19.7822 4.32848 19.7822 5.39C19.7822 6.45153 19.3606 7.46944 18.61 8.22L9.42 17.41C9.0447 17.7853 8.52903 17.9961 7.99 17.9961C7.45097 17.9961 6.9353 17.7853 6.56 17.41C6.1847 17.0347 5.9739 16.519 5.9739 15.98C5.9739 15.441 6.1847 14.9253 6.56 14.55L15.04 6.07" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
      
      <input
        type="text"
        className="chat-input"
        placeholder="Type a message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyPress={handleKeyPress}
      />
      
      <button className="send-button" onClick={handleSubmit} title="Send">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
    </div>
  );
}
