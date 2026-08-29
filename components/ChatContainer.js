import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import MediaMessage from './MediaMessage';

const PAGE_SIZE = 50;
const BUFFER_PAGES = 2;

export default function ChatContainer({ messages, starredIds = [], onToggleStar, jumpToMessageId = null }) {
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: PAGE_SIZE });
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hoveredMessageId, setHoveredMessageId] = useState(null);
  const [showStarMenu, setShowStarMenu] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const containerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const isInitialLoad = useRef(true);
  const longPressTimerRef = useRef(null);
  let lastDate = null;

  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const totalPages = Math.ceil(messages.length / PAGE_SIZE);

  useEffect(() => {
    if (messages.length > 0 && !jumpToMessageId) {
      const start = Math.max(0, messages.length - PAGE_SIZE);
      setVisibleRange({ start, end: messages.length });
    }
  }, [messages]);

  // ✅ FIXED: Show ALL messages from starred to bottom
  useEffect(() => {
    if (!jumpToMessageId) return;
    
    const messageIndex = messages.findIndex(m => 
      String(m.id) === String(jumpToMessageId) || 
      m.id === jumpToMessageId ||
      Number(m.id) === Number(jumpToMessageId)
    );
    
    if (messageIndex !== -1) {
      // Show 5 messages before + ALL messages after (to bottom)
      const start = Math.max(0, messageIndex - 5);
      const end = messages.length;
      
      setVisibleRange({ start, end });
      setIsLoadingMore(false);
      
      // Scroll to the starred message
      setTimeout(() => {
        const messageId = messages[messageIndex]?.id;
        const element = document.getElementById(`message-${messageId}`);
        
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.classList.add('highlight-message');
          setTimeout(() => {
            element.classList.remove('highlight-message');
          }, 3000);
        }
      }, 300);
    }
  }, [jumpToMessageId, messages]);

  useEffect(() => {
    if (isInitialLoad.current && messages.length > 0 && !jumpToMessageId) {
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
      setShowScrollToBottom(false);
    }
  };

  const loadMoreMessages = useCallback(() => {
    setVisibleRange(prev => {
      const newStart = Math.max(0, prev.start - PAGE_SIZE);
      return { ...prev, start: newStart };
    });
  }, []);

  // ✅ Updated: Detect scroll position for button
  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    // Show/hide scroll to bottom button
    const isAtBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;
    setShowScrollToBottom(!isAtBottom);

    // Load more when at top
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
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    if (onToggleStar) {
      onToggleStar(messageId);
    }
    setShowStarMenu(null);
  };

  const handleLongPress = (messageId) => {
    setShowStarMenu(messageId);
  };

  const startLongPress = (messageId) => {
    longPressTimerRef.current = setTimeout(() => {
      handleLongPress(messageId);
    }, 500);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleTouchStart = (messageId) => {
    startLongPress(messageId);
  };

  const handleTouchEnd = () => {
    cancelLongPress();
  };

  const handleTouchMove = () => {
    cancelLongPress();
  };

  const handleMessageContext = (messageId, event) => {
    event.preventDefault();
    setShowStarMenu(messageId);
  };

  lastDate = null;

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
    return starredIds.includes(messageId) || starredIds.includes(Number(messageId));
  };

  return (
    <div 
      className="chat-container" 
      ref={containerRef}
      onScroll={handleScroll}
      onClick={() => setShowStarMenu(null)}
      style={{
        WebkitOverflowScrolling: 'touch',
        overscrollBehaviorY: 'auto',
        position: 'relative'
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
          if (!message) return null;
          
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
                  id={`message-${message.id}`}
                  data-message-id={message.id}
                  className={`message-wrapper ${starred ? 'starred-message' : ''}`}
                  onMouseEnter={() => {
                    if (!isMobile) setHoveredMessageId(messageId);
                  }}
                  onMouseLeave={() => {
                    if (!isMobile) setHoveredMessageId(null);
                  }}
                  onContextMenu={(e) => handleMessageContext(messageId, e)}
                  onTouchStart={() => handleTouchStart(messageId)}
                  onTouchEnd={handleTouchEnd}
                  onTouchMove={handleTouchMove}
                >
                  <div className={`message ${message.isSentByMe ? 'sent' : 'received'}`}>
                    <div className="message-content">
                      {starred && (
                        <div className="star-indicator">⭐</div>
                      )}

                      {!isMobile && hoveredMessageId === messageId && !starred && (
                        <button 
                          className="star-btn"
                          onClick={(e) => handleStarClick(messageId, e)}
                          title="Star message"
                        >
                          ☆
                        </button>
                      )}

                      {!isMobile && starred && (
                        <button 
                          className="star-btn starred"
                          onClick={(e) => handleStarClick(messageId, e)}
                          title="Remove star"
                        >
                          ⭐
                        </button>
                      )}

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

      {/* ✅ Scroll to Bottom Button */}
      {showScrollToBottom && (
        <button 
          className="scroll-to-bottom-btn"
          onClick={() => scrollToBottom(true)}
          title="Scroll to bottom"
        >
          ↓
        </button>
      )}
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