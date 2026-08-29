import React, { useState, useRef, useEffect } from 'react';

export default function ChatHeader({ 
  fileName, 
  onBack, 
  onExport,
  onSearch,
  onFilter,
  onStats,
  onToggleDarkMode,
  darkMode,
  activeFeature,
  onCloseFeature,
  onStarredMessages,
  
  onTheme,
  starredCount = 0
}) {
  const [showMenu, setShowMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const menuRef = useRef(null);
  const contactName = fileName.replace('.txt', '').replace(/whatsapp chat with /i, '');

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const handleMenuAction = (action) => {
    setShowMenu(false);
    switch(action) {
      case 'search':
        onSearch();
        break;
      case 'filter':
        onFilter();
        break;
      case 'stats':
        onStats();
        break;
      case 'starred':
        onStarredMessages();
        break;
      case 'theme':
        onTheme();
        break;
      case 'darkMode':
        onToggleDarkMode();
        break;
      case 'exportTxt':
        onExport('txt');
        break;
      case 'exportPdf':
        onExport('pdf');
        break;
      case 'exportHtml':
        onExport('html');
        break;
      case 'clearChat':
        if (confirm('Clear all messages? This action cannot be undone.')) {
          onBack();
        }
        break;
      default:
        break;
    }
  };

  const getFeatureLabel = () => {
    switch(activeFeature) {
      case 'search':
        return '🔍 Searching...';
      case 'filter':
        return '⚡ Filtering...';
      case 'stats':
        return '📊 Statistics View';
      case 'starred':
        return '⭐ Starred Messages';
      
      case 'theme':
        return '🎨 Chat Theme';
      default:
        return '';
    }
  };

  return (
    <>
      <div className="chat-header">
        <button className="back-button" onClick={onBack} title="Back" aria-label="Back">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        
        <div className="avatar">
          {contactName.charAt(0).toUpperCase()}
        </div>
        
        <div className="header-info">
          <div className="header-name">{contactName}</div>
          <div className="header-status">
            {starredCount > 0 ? `${starredCount} starred` : 'online'}
          </div>
        </div>
        
        <div className="header-actions">
          {/* Search Icon - Always visible */}
          <button 
            className={`header-action-btn ${activeFeature === 'search' ? 'active' : ''}`}
            onClick={onSearch} 
            title="Search (Ctrl+K)"
            aria-label="Search"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
              <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>

          {/* Starred Messages Quick Access - Only on desktop or if starred > 0 */}
          {starredCount > 0 && !isMobile && (
            <button 
              className={`header-action-btn ${activeFeature === 'starred' ? 'active' : ''}`}
              onClick={onStarredMessages} 
              title="Starred Messages"
              aria-label="Starred Messages"
            >
              <span style={{ fontSize: '18px' }}>⭐</span>
              <span className="star-badge">{starredCount}</span>
            </button>
          )}
          
          {/* Three-Dot Menu */}
          <div className="menu-container" ref={menuRef}>
            <button 
              className={`header-action-btn ${showMenu ? 'active' : ''}`}
              onClick={() => setShowMenu(!showMenu)}
              title="More options"
              aria-label="More options"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="5" r="2"/>
                <circle cx="12" cy="12" r="2"/>
                <circle cx="12" cy="19" r="2"/>
              </svg>
            </button>
            
            {showMenu && (
              <>
                <div className="menu-backdrop" onClick={() => setShowMenu(false)} />
                <div className="dropdown-menu">
                  <div className="menu-header">
                    <strong>Chat Options</strong>
                    <button className="menu-close-btn" onClick={() => setShowMenu(false)}>✕</button>
                  </div>
                  
                  <button className="menu-item" onClick={() => handleMenuAction('search')}>
                    <span className="menu-icon">🔍</span>
                    <span className="menu-text">
                      <strong>Search</strong>
                      <small>Find messages (Ctrl+K)</small>
                    </span>
                  </button>
                  
                  <button className="menu-item" onClick={() => handleMenuAction('filter')}>
                    <span className="menu-icon">⚡</span>
                    <span className="menu-text">
                      <strong>Filter Messages</strong>
                      <small>Filter by type, sender</small>
                    </span>
                  </button>
                  
                  <button className="menu-item" onClick={() => handleMenuAction('starred')}>
                    <span className="menu-icon">⭐</span>
                    <span className="menu-text">
                      <strong>Starred Messages</strong>
                      <small>{starredCount > 0 ? `${starredCount} starred` : 'No starred messages'}</small>
                    </span>
                  </button>
                  
                  
                  <button className="menu-item" onClick={() => handleMenuAction('stats')}>
                    <span className="menu-icon">📊</span>
                    <span className="menu-text">
                      <strong>Statistics</strong>
                      <small>View detailed analytics</small>
                    </span>
                  </button>
                  
                  <button className="menu-item" onClick={() => handleMenuAction('theme')}>
                    <span className="menu-icon">🎨</span>
                    <span className="menu-text">
                      <strong>Chat Theme</strong>
                      <small>Change chat wallpaper</small>
                    </span>
                  </button>
                  
                  <div className="menu-divider"></div>
                  
                  <button className="menu-item" onClick={() => handleMenuAction('darkMode')}>
                    <span className="menu-icon">{darkMode ? '☀️' : '🌙'}</span>
                    <span className="menu-text">
                      <strong>{darkMode ? 'Light Mode' : 'Dark Mode'}</strong>
                      <small>Toggle theme (Ctrl+D)</small>
                    </span>
                  </button>
                  
                  <div className="menu-divider"></div>
                  
                  <button className="menu-item" onClick={() => handleMenuAction('exportTxt')}>
                    <span className="menu-icon">📄</span>
                    <span className="menu-text">
                      <strong>Export as TXT</strong>
                      <small>Download as text file</small>
                    </span>
                  </button>
                  
                  <button className="menu-item" onClick={() => handleMenuAction('exportPdf')}>
                    <span className="menu-icon">📑</span>
                    <span className="menu-text">
                      <strong>Export as PDF</strong>
                      <small>Download as PDF file</small>
                    </span>
                  </button>
                  
                  <button className="menu-item" onClick={() => handleMenuAction('exportHtml')}>
                    <span className="menu-icon">🌐</span>
                    <span className="menu-text">
                      <strong>Export as HTML</strong>
                      <small>Download as webpage</small>
                    </span>
                  </button>
                  
                  <div className="menu-divider"></div>
                  
                  <button className="menu-item menu-item-danger" onClick={() => handleMenuAction('clearChat')}>
                    <span className="menu-icon">🗑️</span>
                    <span className="menu-text">
                      <strong>Clear Chat</strong>
                      <small>Delete all messages</small>
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {activeFeature && (
        <div className="active-feature-bar">
          <span className="active-feature-label">
            {getFeatureLabel()}
          </span>
          <button className="close-feature-btn" onClick={onCloseFeature}>
            ✕ Close
          </button>
        </div>
      )}
    </>
  );
}