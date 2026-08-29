import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import MediaMessage from './MediaMessage';

const PAGE_SIZE = 50;
const BUFFER_PAGES = 2;

export default function ChatContainer({ messages, starredIds = [], onToggleStar }) {
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: PAGE_SIZE });
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hoveredMessageId, setHoveredMessageId] = useState(null);
  const [showStarMenu, setShowStarMenu] = useState(null);
  const [touchStartX, setTouchStartX] = useState(null);
  const [touchStartY, setTouchStartY] = useState(null);
  const containerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const isInitialLoad = useRef(true);
  let lastDate = null;

  const totalPages = Math.ceil(messages.length / PAGE_SIZE);

  useEffect(() => {
    if (messages.length > 0) {
      const start = Math.max(0, messages.length - PAGE_SIZE);
      setVisibleRange({ start, end: messages.length });
    }
  }, [messages]);

  useEffect(() => {
    if (isInitialLoad.current && messages.length > 0) {
      scrollToBottom(false);
      isInitialLoad.current = false;
    }
  }, [visibleRange]);

  const scrollToBottom = (smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ 
        behavior: smooth ? 'smooth' : 'auto',
        block: 'end'
      });
    }
  };

  const loadMoreMessages = useCallback(() => {
    setVisibleRange(prev => {
      const newStart = Math.max(0, prev.start - PAGE_SIZE);
      return { ...prev, start: newStart };
    });
  }, []);

  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    if (container.scrollTop < 100 && visibleRange.start > 0 && !isLoadingMore) {
      setIsLoadingMore(true);
      loadMoreMessages();
      setTimeout(() => setIsLoadingMore(false), 100);
    }
  }, [visibleRange.start, isLoadingMore, loadMoreMessages]);

  const visibleMessages = useMemo(() => {
    return messages.slice(visibleRange.start, visibleRange.end);
  }, [messages, visibleRange]);

  const handleStarClick = (messageId, event) => {
    event.stopPropagation();
    if (onToggleStar) {
      onToggleStar(messageId);
    }
    setShowStarMenu(null);
  };

  const handleMessageContext = (messageId, event) => {
    event.preventDefault();
    setShowStarMenu(messageId);
  };

  // Mobile touch handlers
  const handleTouchStart = (messageId, event) => {
    setTouchStartX(event.touches[0].clientX);
    setTouchStartY(event.touches[0].clientY);
  };

  const handleTouchEnd = (messageId, event) => {
    if (touchStartX === null || touchStartY === null) return;

    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;

    // Detect swipe left/right (for future actions)
    if (Math.abs(deltaX) > 50 && Math.abs(deltaY) < 30) {
      // Swipe detected
      if (deltaX < 0) {
        // Swipe left - could show actions
        setShowStarMenu(messageId);
      }
    }

    // Reset touch positions
    setTouchStartX(null);
    setTouchStartY(null);
  };

  const handleLongPress = (messageId) => {
    setShowStarMenu(messageId);
  };

  let longPressTimer;

  const startLongPress = (messageId) => {
    longPressTimer = setTimeout(() => {
      handleLongPress(messageId);
    }, 500);
  };

  const cancelLongPress = () => {
    clearTimeout(longPressTimer);
  };

  lastDate = null;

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
      message.content.includes('contact card') ||
      message.content.includes('📍') ||
      message.content.includes('.jpg') ||
      message.content.includes('.png') ||
      message.content.includes('.mp4') ||
      message.content.includes('.mp3') ||
      message.content.includes('.pdf') ||
      message.content.includes('.gif')
    );
  };

  const isStarred = (messageId) => {
    return starredIds.includes(messageId);
  };

  return (
    <div 
      className="chat-container" 
      ref={containerRef}
      onScroll={handleScroll}
      onClick={() => setShowStarMenu(null)}
      style={{
        WebkitOverflowScrolling: 'touch',
        overscrollBehavior: 'contain',
        touchAction: 'pan-y'
      }}
    >
      <div className="messages-wrapper">
        {visibleRange.start > 0 && (
          <div className="load-more-indicator">
            <button onClick={loadMoreMessages} className="load-more-btn">
              ↑ Load More Messages ({visibleRange.start.toLocaleString()} remaining)
            </button>
          </div>
        )}
        
        {visibleMessages.map((message, index) => {
          const showDate = message.date && message.date !== lastDate;
          if (showDate) {
            lastDate = message.date;
          }

          const messageId = message.id || `msg-${visibleRange.start + index}`;
          const starred = isStarred(messageId);

          return (
            <React.Fragment key={messageId}>
              {showDate && (
                <div className="date-separator">
                  <span className="date-badge">{formatDate(message.date)}</span>
                </div>
              )}
              
              {message.isSystem ? (
                <div className="system-message">
                  <div className="system-message-content">
                    {message.content}
                  </div>
                </div>
              ) : (
                <div 
                  id={`message-${messageId}`}
                  className={`message-wrapper ${starred ? 'starred-message' : ''}`}
                  onMouseEnter={() => setHoveredMessageId(messageId)}
                  onMouseLeave={() => setHoveredMessageId(null)}
                  onContextMenu={(e) => handleMessageContext(messageId, e)}
                  onTouchStart={(e) => {
                    handleTouchStart(messageId, e);
                    startLongPress(messageId);
                  }}
                  onTouchEnd={(e) => {
                    handleTouchEnd(messageId, e);
                    cancelLongPress();
                  }}
                  onTouchMove={cancelLongPress}
                >
                  <div className={`message ${message.isSentByMe ? 'sent' : 'received'}`}>
                    <div className="message-content">
                      {/* Star indicator */}
                      {starred && (
                        <div className="star-indicator">
                          ⭐
                        </div>
                      )}

                      {/* Star button - visible on hover (desktop) or always (mobile) */}
                      {(hoveredMessageId === messageId || starred) && (
                        <button 
                          className={`star-btn ${starred ? 'starred' : ''}`}
                          onClick={(e) => handleStarClick(messageId, e)}
                          title={starred ? 'Remove star' : 'Star message'}
                        >
                          {starred ? '⭐' : '☆'}
                        </button>
                      )}

                      {/* Context menu for star */}
                      {showStarMenu === messageId && (
                        <>
                          <div className="context-menu-backdrop" onClick={() => setShowStarMenu(null)} />
                          <div className="message-context-menu">
                            <button 
                              className="context-menu-item"
                              onClick={(e) => handleStarClick(messageId, e)}
                            >
                              <span className="context-menu-icon">{starred ? '⭐' : '☆'}</span>
                              {starred ? 'Remove Star' : 'Add Star'}
                            </button>
                            <button 
                              className="context-menu-item"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigator.clipboard.writeText(message.content);
                                setShowStarMenu(null);
                              }}
                            >
                              <span className="context-menu-icon">📋</span>
                              Copy Message
                            </button>
                            <button 
                              className="context-menu-item"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (navigator.share) {
                                  navigator.share({ text: message.content });
                                } else {
                                  navigator.clipboard.writeText(message.content);
                                }
                                setShowStarMenu(null);
                              }}
                            >
                              <span className="context-menu-icon">📤</span>
                              Share
                            </button>
                          </div>
                        </>
                      )}

                      {!message.isSentByMe && (
                        <div className="sender-name" style={{ color: getSenderColor(message.sender) }}>
                          {message.sender}
                        </div>
                      )}
                      
                      {isMediaMessage(message) ? (
                        <MediaMessage message={message} isSentByMe={message.isSentByMe} />
                      ) : (
                        <div className="message-text">{message.content}</div>
                      )}
                      
                      <div className="message-meta">
                        <span className="timestamp">{message.timestamp}</span>
                        {message.isSentByMe && (
                          <span className="tick read">✓✓</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}

function formatDate(dateStr) {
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
      weekday: 'long', 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
  }
}

function getSenderColor(sender) {
  const colors = [
    '#e91e63', '#9c27b0', '#3f51b5', '#2196f3', 
    '#009688', '#4caf50', '#ff9800', '#f44336',
    '#00bcd4', '#673ab7', '#ff5722', '#795548'
  ];
  
  let hash = 0;
  for (let i = 0; i < sender.length; i++) {
    hash = sender.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return colors[Math.abs(hash) % colors.length];
}