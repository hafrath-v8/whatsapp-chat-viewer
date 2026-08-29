import React, { useState, useEffect, useMemo } from 'react';

export default function StarredMessages({ messages, starredIds, onClose, onUnstar, onJumpToMessage }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all'); // all, text, media
  const [sortOrder, setSortOrder] = useState('newest'); // newest, oldest
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // list, grid

  const starredMessages = useMemo(() => {
    const starred = messages.filter(msg => starredIds.includes(msg.id));
    
    // Apply search
    let filtered = starred;
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(msg => 
        msg.content && msg.content.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply filter
    if (selectedFilter === 'text') {
      filtered = filtered.filter(msg => !isMediaMessage(msg));
    } else if (selectedFilter === 'media') {
      filtered = filtered.filter(msg => isMediaMessage(msg));
    }
    
    // Apply sort
    if (sortOrder === 'newest') {
      filtered = [...filtered].reverse();
    }
    
    return filtered;
  }, [messages, starredIds, searchTerm, selectedFilter, sortOrder]);

  const isMediaMessage = (message) => {
    if (!message.content) return false;
    return (
      message.content.includes('omitted') ||
      message.content.includes('IMG-') ||
      message.content.includes('VID-') ||
      message.content.includes('AUD-') ||
      message.content.includes('DOC-') ||
      message.content.includes('STK-') ||
      message.content.includes('GIF') ||
      message.content.includes('location') ||
      message.content.includes('vCard') ||
      message.content.includes('.jpg') ||
      message.content.includes('.png') ||
      message.content.includes('.mp4') ||
      message.content.includes('.mp3') ||
      message.content.includes('.pdf') ||
      message.content.includes('.gif')
    );
  };

  const formatMessageDate = (dateStr) => {
    if (!dateStr) return '';
    const [day, month, year] = dateStr.split('/');
    const date = new Date(year, month - 1, day);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    }
  };

  const getMessagePreview = (message) => {
    if (!message.content) return '';
    if (isMediaMessage(message)) {
      return '📎 Media message';
    }
    return message.content.length > 100 
      ? message.content.substring(0, 100) + '...' 
      : message.content;
  };

  const getMediaIcon = (message) => {
    if (!message.content) return '💬';
    if (message.content.includes('image') || message.content.includes('IMG-') || message.content.includes('.jpg') || message.content.includes('.png')) return '🖼️';
    if (message.content.includes('video') || message.content.includes('VID-') || message.content.includes('.mp4')) return '🎬';
    if (message.content.includes('audio') || message.content.includes('AUD-') || message.content.includes('.mp3')) return '🎵';
    if (message.content.includes('document') || message.content.includes('DOC-') || message.content.includes('.pdf')) return '📄';
    if (message.content.includes('location') || message.content.includes('📍')) return '📍';
    if (message.content.includes('contact') || message.content.includes('vCard')) return '👤';
    if (message.content.includes('sticker') || message.content.includes('STK-')) return '🎨';
    if (message.content.includes('GIF') || message.content.includes('.gif')) return '🎞️';
    return '💬';
  };

  return (
    <div className="starred-messages-container">
      {/* Header */}
      <div className="starred-header">
        <div className="starred-header-top">
          <button className="starred-back-btn" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <div className="starred-header-title">
            <h2>⭐ Starred Messages</h2>
            <span>{starredIds.length} messages</span>
          </div>
          <div className="starred-header-actions">
            <button 
              className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List view"
            >
              ☰
            </button>
            <button 
              className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid view"
            >
              ⊞
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="starred-search-bar">
          <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
            <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <input
            type="text"
            placeholder="Search starred messages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm('')}>✕</button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="starred-filters">
          <button 
            className={`filter-tab ${selectedFilter === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedFilter('all')}
          >
            All
          </button>
          <button 
            className={`filter-tab ${selectedFilter === 'text' ? 'active' : ''}`}
            onClick={() => setSelectedFilter('text')}
          >
            💬 Text
          </button>
          <button 
            className={`filter-tab ${selectedFilter === 'media' ? 'active' : ''}`}
            onClick={() => setSelectedFilter('media')}
          >
            📎 Media
          </button>
          <select 
            className="sort-select"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Message List */}
      <div className={`starred-list ${viewMode === 'grid' ? 'grid-view' : 'list-view'}`}>
        {starredMessages.length === 0 ? (
          <div className="starred-empty-state">
            <div className="empty-icon">⭐</div>
            <h3>{searchTerm ? 'No Results Found' : 'No Starred Messages'}</h3>
            <p>
              {searchTerm 
                ? `No messages match "${searchTerm}"` 
                : 'Hover over any message and click ☆ to star it'}
            </p>
            {searchTerm && (
              <button className="clear-filter-btn" onClick={() => setSearchTerm('')}>
                Clear Search
              </button>
            )}
          </div>
        ) : (
          starredMessages.map((message, index) => (
            <div 
              key={message.id} 
              className={`starred-item ${selectedMessage === message.id ? 'selected' : ''}`}
              onClick={() => setSelectedMessage(selectedMessage === message.id ? null : message.id)}
            >
              <div className="starred-item-header">
                <div className="starred-sender-info">
                  <div 
                    className="starred-avatar"
                    style={{ background: getColorForSender(message.sender) }}
                  >
                    {message.sender ? message.sender.charAt(0).toUpperCase() : '?'}
                  </div>
                  <div className="starred-sender-details">
                    <strong className="starred-sender">{message.sender}</strong>
                    <div className="starred-meta">
                      <span className="starred-date">{formatMessageDate(message.date)}</span>
                      <span className="dot">•</span>
                      <span className="starred-time">{message.timestamp}</span>
                    </div>
                  </div>
                </div>
                <button 
                  className="star-toggle-btn active"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUnstar(message.id);
                  }}
                  title="Remove star"
                >
                  ⭐
                </button>
              </div>

              <div className="starred-content-wrapper">
                {isMediaMessage(message) ? (
                  <div className="starred-media-preview">
                    <span className="media-type-icon">{getMediaIcon(message)}</span>
                    <span className="media-type-text">Media Message</span>
                  </div>
                ) : (
                  <div className="starred-content">
                    {message.content}
                  </div>
                )}
              </div>

              {selectedMessage === message.id && (
                <div className="starred-item-actions">
                  <button 
                    className="action-btn jump-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onJumpToMessage(message.id);
                    }}
                  >
                    <span>📍</span> Jump to Message
                  </button>
                  <button 
                    className="action-btn copy-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard.writeText(message.content);
                      alert('Message copied!');
                    }}
                  >
                    <span>📋</span> Copy
                  </button>
                  <button 
                    className="action-btn share-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (navigator.share) {
                        navigator.share({ text: message.content });
                      } else {
                        navigator.clipboard.writeText(message.content);
                        alert('Message copied!');
                      }
                    }}
                  >
                    <span>📤</span> Share
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="starred-footer">
        <span>{starredMessages.length} of {starredIds.length} starred messages</span>
      </div>
    </div>
  );
}

function getColorForSender(sender) {
  const colors = ['#25d366', '#34b7f1', '#ff9800', '#e91e63', '#9c27b0', '#f44336', '#00bcd4', '#ff5722'];
  let hash = 0;
  for (let i = 0; i < sender.length; i++) {
    hash = sender.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}