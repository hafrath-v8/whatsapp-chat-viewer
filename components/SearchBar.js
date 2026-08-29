import React, { useState, useEffect, useRef } from 'react';

export default function SearchBar({ messages, onSearchResults, onClose }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [currentResultIndex, setCurrentResultIndex] = useState(0);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  const performSearch = (term) => {
    setSearchTerm(term);
    
    if (!term.trim()) {
      setSearchResults([]);
      onSearchResults([]);
      return;
    }

    try {
      const searchLower = term.toLowerCase();
      const results = [];
      
      messages.forEach((message, index) => {
        if (message && !message.isSystem && message.content) {
          if (message.content.toLowerCase().includes(searchLower)) {
            results.push({
              messageIndex: index,
              message: message
            });
          }
        }
      });
      
      setSearchResults(results);
      setCurrentResultIndex(0);
      onSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
      onSearchResults([]);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value;
    performSearch(term);
  };

  const navigateToResult = (direction) => {
    if (searchResults.length === 0) return;
    
    let newIndex;
    if (direction === 'next') {
      newIndex = (currentResultIndex + 1) % searchResults.length;
    } else {
      newIndex = (currentResultIndex - 1 + searchResults.length) % searchResults.length;
    }
    
    setCurrentResultIndex(newIndex);
    
    const result = searchResults[newIndex];
    if (result && result.message) {
      const messageId = result.message.id || `msg-${result.messageIndex}`;
      const messageElement = document.getElementById(`message-${messageId}`);
      if (messageElement) {
        messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        messageElement.classList.add('highlight-message');
        setTimeout(() => {
          messageElement.classList.remove('highlight-message');
        }, 2000);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey) {
        navigateToResult('prev');
      } else {
        navigateToResult('next');
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="search-bar">
      <div className="search-bar-header">
        <button className="search-back-btn" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        
        <div className="search-input-container">
          <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
            <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search messages..."
            value={searchTerm}
            onChange={handleSearch}
            onKeyDown={handleKeyDown}
          />
          {searchTerm && (
            <button className="clear-search-btn" onClick={() => performSearch('')}>
              ✕
            </button>
          )}
        </div>
        
        {searchResults.length > 0 && (
          <div className="search-counter">
            {currentResultIndex + 1}/{searchResults.length}
          </div>
        )}
      </div>

      {searchResults.length > 0 && (
        <div className="search-navigation">
          <button className="nav-btn" onClick={() => navigateToResult('prev')}>↑</button>
          <button className="nav-btn" onClick={() => navigateToResult('next')}>↓</button>
        </div>
      )}

      {searchTerm && searchResults.length === 0 && (
        <div className="no-results">
          <div className="no-results-icon">🔍</div>
          <p>No messages found for "{searchTerm}"</p>
        </div>
      )}
    </div>
  );
}