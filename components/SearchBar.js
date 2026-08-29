import React, { useState, useEffect, useRef } from 'react';

export default function SearchBar({ messages, onSearchResults, onClose }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [currentResultIndex, setCurrentResultIndex] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [searchOptions, setSearchOptions] = useState({
    caseSensitive: false,
    wholeWord: false,
    searchInSender: true,
    searchInContent: true
  });
  const searchInputRef = useRef(null);

  // Load search history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('searchHistory');
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  // Save search history to localStorage
  const saveToHistory = (term) => {
    if (!term.trim()) return;
    const updatedHistory = [term, ...searchHistory.filter(item => item !== term)].slice(0, 10);
    setSearchHistory(updatedHistory);
    localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));
  };

  const performSearch = (term) => {
    setSearchTerm(term);
    
    if (!term.trim()) {
      setSearchResults([]);
      onSearchResults([]);
      setShowHistory(true);
      return;
    }

    setIsSearching(true);
    setShowHistory(false);
    
    // Search through messages
    const results = [];
    let searchPattern = term;
    
    if (!searchOptions.caseSensitive) {
      searchPattern = searchPattern.toLowerCase();
    }
    
    if (searchOptions.wholeWord) {
      searchPattern = `\\b${searchPattern}\\b`;
    }
    
    const regex = new RegExp(searchPattern, searchOptions.caseSensitive ? 'g' : 'gi');
    
    messages.forEach((message, index) => {
      if (message.isSystem) return;
      
      let searchableText = '';
      if (searchOptions.searchInContent && message.content) {
        searchableText += message.content;
      }
      if (searchOptions.searchInSender && message.sender) {
        searchableText += ' ' + message.sender;
      }
      
      if (!searchOptions.caseSensitive) {
        searchableText = searchableText.toLowerCase();
      }
      
      if (regex.test(searchableText)) {
        results.push({
          messageIndex: index,
          message: message,
          matchText: highlightMatch(message.content, term)
        });
      }
    });
    
    setSearchResults(results);
    setCurrentResultIndex(0);
    setIsSearching(false);
    onSearchResults(results);
  };

  const handleSearch = (e) => {
    const term = e.target.value;
    performSearch(term);
  };

  const highlightMatch = (text, term) => {
    if (!text || !term) return text;
    
    const regex = new RegExp(`(${term})`, searchOptions.caseSensitive ? 'g' : 'gi');
    return text.replace(regex, '<mark>$1</mark>');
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
    
    // Scroll to the message
    const result = searchResults[newIndex];
    if (result && result.message) {
      const messageElement = document.getElementById(`message-${result.message.id}`);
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

  const handleHistoryClick = (term) => {
    performSearch(term);
    saveToHistory(term);
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
  };

  const toggleSearchOption = (option) => {
    setSearchOptions(prev => ({
      ...prev,
      [option]: !prev[option]
    }));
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
            onFocus={() => setShowHistory(true)}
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
          <button 
            className="nav-btn" 
            onClick={() => navigateToResult('prev')}
            title="Previous result (Shift+Enter)"
          >
            ↑
          </button>
          <button 
            className="nav-btn" 
            onClick={() => navigateToResult('next')}
            title="Next result (Enter)"
          >
            ↓
          </button>
        </div>
      )}

      {showHistory && searchHistory.length > 0 && !searchTerm && (
        <div className="search-history">
          <div className="history-header">
            <strong>Recent Searches</strong>
            <button className="clear-history-btn" onClick={clearHistory}>
              Clear
            </button>
          </div>
          {searchHistory.map((term, index) => (
            <button 
              key={index} 
              className="history-item"
              onClick={() => handleHistoryClick(term)}
            >
              <span className="history-icon">🕐</span>
              {term}
            </button>
          ))}
        </div>
      )}

      {searchTerm && searchResults.length === 0 && !isSearching && (
        <div className="no-results">
          <div className="no-results-icon">🔍</div>
          <p>No messages found for "{searchTerm}"</p>
          <small>Try different keywords or check search options</small>
        </div>
      )}

      <div className="search-options">
        <label className="option-label">
          <input 
            type="checkbox" 
            checked={searchOptions.caseSensitive}
            onChange={() => toggleSearchOption('caseSensitive')}
          />
          Case Sensitive
        </label>
        <label className="option-label">
          <input 
            type="checkbox" 
            checked={searchOptions.wholeWord}
            onChange={() => toggleSearchOption('wholeWord')}
          />
          Whole Word
        </label>
        <label className="option-label">
          <input 
            type="checkbox" 
            checked={searchOptions.searchInSender}
            onChange={() => toggleSearchOption('searchInSender')}
          />
          Search Sender
        </label>
        <label className="option-label">
          <input 
            type="checkbox" 
            checked={searchOptions.searchInContent}
            onChange={() => toggleSearchOption('searchInContent')}
          />
          Search Content
        </label>
      </div>
    </div>
  );
}