import React, { useState, useEffect, useMemo } from 'react';

export default function StarredMessages({ messages, starredIds, onClose, onUnstar, onJumpToMessage }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [viewMode, setViewMode] = useState('list');

  // ✅ ADDED: Escape key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const starredMessages = useMemo(() => {
    const starred = messages.filter(msg => 
      starredIds.includes(Number(msg.id)) || starredIds.includes(msg.id)
    );
    
    let filtered = starred;
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(msg => 
        msg.content && msg.content.toLowerCase().includes(searchLower)
      );
    }
    
    if (selectedFilter === 'text') {
      filtered = filtered.filter(msg => !isMediaMessage(msg));
    } else if (selectedFilter === 'media') {
      filtered = filtered.filter(msg => isMediaMessage(msg));
    }
    
    if (sortOrder === 'newest') {
      filtered = [...filtered].reverse();
    }
    
    return filtered;
  }, [messages, starredIds, searchTerm, selectedFilter, sortOrder]);

  const isMediaMessage = (message) => {
    if (!message || !message.content) return false;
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

  const getMediaIcon = (message) => {
    if (!message.content) return '💬';
    if (message.content.includes('image') || message.content.includes('IMG-')) return '🖼️';
    if (message.content.includes('video') || message.content.includes('VID-')) return '🎬';
    if (message.content.includes('audio') || message.content.includes('AUD-')) return '🎵';
    if (message.content.includes('document') || message.content.includes('DOC-')) return '📄';
    if (message.content.includes('location')) return '📍';
    if (message.content.includes('contact') || message.content.includes('vCard')) return '👤';
    if (message.content.includes('sticker') || message.content.includes('STK-')) return '🎨';
    if (message.content.includes('GIF')) return '🎞️';
    return '💬';
  };

  return (
    <div className="starred-messages-polished">
      {/* Header */}
      <div className="smp-header">
        <div className="smp-header-top">
          {/* ✅ Back button - closes */}
          <button className="smp-back-btn" onClick={onClose} title="Back">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          
          <div className="smp-title">
            <h2>Starred Messages</h2>
            <span>{starredIds.length} starred</span>
          </div>
          
          {/* ✅ Close button */}
          <button className="smp-close-x" onClick={onClose} title="Close">✕</button>
          
          <div className="smp-view-toggle">
            <button 
              className={`smp-view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List view"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <rect x="4" y="5" width="16" height="2" rx="1"/>
                <rect x="4" y="11" width="16" height="2" rx="1"/>
                <rect x="4" y="17" width="16" height="2" rx="1"/>
              </svg>
            </button>
            <button 
              className={`smp-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid view"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <rect x="4" y="4" width="7" height="7" rx="1"/>
                <rect x="13" y="4" width="7" height="7" rx="1"/>
                <rect x="4" y="13" width="7" height="7" rx="1"/>
                <rect x="13" y="13" width="7" height="7" rx="1"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="smp-search">
          <svg className="smp-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
            <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <input
            type="text"
            placeholder="Search starred..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="smp-clear-search" onClick={() => setSearchTerm('')}>✕</button>
          )}
        </div>

        {/* Filters */}
        <div className="smp-filters">
          <button 
            className={`smp-filter-btn ${selectedFilter === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedFilter('all')}
          >
            All
          </button>
          <button 
            className={`smp-filter-btn ${selectedFilter === 'text' ? 'active' : ''}`}
            onClick={() => setSelectedFilter('text')}
          >
            💬 Text
          </button>
          <button 
            className={`smp-filter-btn ${selectedFilter === 'media' ? 'active' : ''}`}
            onClick={() => setSelectedFilter('media')}
          >
            📎 Media
          </button>
          <select 
            className="smp-sort"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      {/* Content */}
      <div className={`smp-content ${viewMode === 'grid' ? 'grid-view' : 'list-view'}`}>
        {starredMessages.length === 0 ? (
          <div className="smp-empty">
            <div className="smp-empty-icon">⭐</div>
            <h3>{searchTerm ? 'No Results' : 'No Starred Messages'}</h3>
            <p>
              {searchTerm 
                ? `No messages match "${searchTerm}"` 
                : 'Tap the star on any message to save it here'}
            </p>
          </div>
        ) : (
          starredMessages.map((message) => (
            <div 
              key={message.id} 
              className={`smp-item ${selectedMessage === message.id ? 'expanded' : ''}`}
              onClick={() => setSelectedMessage(selectedMessage === message.id ? null : message.id)}
            >
              <div className="smp-item-header">
                <div className="smp-sender-info">
                  <div 
                    className="smp-avatar"
                    style={{ background: getColorForSender(message.sender) }}
                  >
                    {message.sender ? message.sender.charAt(0).toUpperCase() : '?'}
                  </div>
                  <div className="smp-sender-details">
                    <strong>{message.sender}</strong>
                    <span>{formatMessageDate(message.date)} • {message.timestamp}</span>
                  </div>
                </div>
                <button 
                  className="smp-unstar-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUnstar(Number(message.id));
                  }}
                  title="Remove star"
                >
                  ★
                </button>
              </div>

              <div className="smp-message-content">
                {isMediaMessage(message) ? (
                  <div className="smp-media-info">
                    <span className="smp-media-icon">{getMediaIcon(message)}</span>
                    <span>Media Message</span>
                  </div>
                ) : (
                  <p>{message.content}</p>
                )}
              </div>

              {selectedMessage === message.id && (
                <div className="smp-actions">
                  <button 
                    className="smp-action-btn smp-jump"
                    onClick={(e) => {
                      e.stopPropagation();
                      onJumpToMessage(Number(message.id));
                    }}
                  >
                    <span>📍</span> Jump to Message
                  </button>
                  <button 
                    className="smp-action-btn smp-copy"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard.writeText(message.content);
                    }}
                  >
                    <span>📋</span> Copy
                  </button>
                  <button 
                    className="smp-action-btn smp-share"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (navigator.share) {
                        navigator.share({ text: message.content });
                      } else {
                        navigator.clipboard.writeText(message.content);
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