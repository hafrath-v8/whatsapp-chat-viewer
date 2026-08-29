'use client';

import { useState, useRef, useEffect } from 'react';
import ChatHeader from '../components/ChatHeader';
import ChatContainer from '../components/ChatContainer';
import ChatInput from '../components/ChatInput';
import SearchBar from '../components/SearchBar';
import StatsDashboard from '../components/StatsDashboard';
import FilterBar from '../components/FilterBar';
import StarredMessages from '../components/StarredMessages';
import KeyboardShortcuts from '../components/KeyboardShortcuts';
import ThemeSelector from '../components/ThemeSelector';

import { 
  saveChatToIndexedDB, 
  loadChatFromIndexedDB, 
  deleteChatFromIndexedDB,
  getStorageInfo,
  exportChatToFile
} from '../utils/indexedDB';
import { 
  loadStarredMessages, 
  toggleStarMessage,
  saveStarredMessages
} from '../utils/starredMessages';
import { exportChatAsHTML } from '../utils/exportHTML';

const THEMES = [
  { id: 'default', name: 'Default', background: '#e5ddd5', pattern: 'default' },
  { id: 'dark', name: 'Dark', background: '#0b141a', pattern: 'dark' },
  { id: 'light', name: 'Light', background: '#f0f0f0', pattern: 'light' },
  { id: 'green', name: 'Green', background: '#dcf8c6', pattern: 'green' },
  { id: 'blue', name: 'Blue', background: '#e3f2fd', pattern: 'blue' },
  { id: 'pink', name: 'Pink', background: '#fce4ec', pattern: 'pink' },
  { id: 'purple', name: 'Purple', background: '#f3e5f5', pattern: 'purple' },
  { id: 'orange', name: 'Orange', background: '#fff3e0', pattern: 'orange' },
  { id: 'teal', name: 'Teal', background: '#e0f2f1', pattern: 'teal' },
  { id: 'nature', name: 'Nature', background: '#e8f5e9', pattern: 'nature' },
  { id: 'sunset', name: 'Sunset', background: '#fbe9e7', pattern: 'sunset' },
  { id: 'ocean', name: 'Ocean', background: '#e1f5fe', pattern: 'ocean' },
];

const PATTERNS = {
  default: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d5d0c9' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
  dark: `none`,
  light: `none`,
  green: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23c8e6c9' fill-opacity='0.3'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
  blue: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23bbdefb' fill-opacity='0.3'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
  pink: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23f8bbd0' fill-opacity='0.3'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
  purple: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23e1bee7' fill-opacity='0.3'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
  orange: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffe0b2' fill-opacity='0.3'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
  teal: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23b2dfdb' fill-opacity='0.3'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
  nature: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23c8e6c9' fill-opacity='0.4'%3E%3Cpath d='M30 10c-5 0-8 3-8 8 0 3 2 5 4 7-4 1-7 4-7 8 0 5 5 9 11 9s11-4 11-9c0-4-3-7-7-8 2-2 4-4 4-7 0-5-3-8-8-8z'/%3E%3C/g%3E%3C/svg%3E")`,
  sunset: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffccbc' fill-opacity='0.4'%3E%3Ccircle cx='30' cy='30' r='15'/%3E%3C/g%3E%3C/svg%3E")`,
  ocean: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23b3e5fc' fill-opacity='0.4'%3E%3Cpath d='M0 30 Q15 20 30 30 T60 30 V60 H0 Z'/%3E%3C/g%3E%3C/svg%3E")`,
};

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [filteredMessages, setFilteredMessages] = useState([]);
  const [fileName, setFileName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoadingSaved, setIsLoadingSaved] = useState(true);
  const [showSearch, setShowSearch] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [showStarred, setShowStarred] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [showTheme, setShowTheme] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [activeFeature, setActiveFeature] = useState(null);
  const [starredIds, setStarredIds] = useState([]);
  const [chatTheme, setChatTheme] = useState('default');
  const fileInputRef = useRef(null);
  const workerRef = useRef(null);

  // Apply theme helper functions
  const applyTheme = (themeId) => {
    const theme = THEMES.find(t => t.id === themeId);
    if (theme) {
      document.documentElement.style.setProperty('--chat-bg', theme.background);
      document.documentElement.style.setProperty('--chat-pattern', PATTERNS[theme.pattern] || 'none');
      document.documentElement.style.setProperty('--chat-pattern-size', 'auto');
      document.documentElement.style.setProperty('--chat-pattern-position', 'center');
      document.documentElement.style.setProperty('--chat-pattern-repeat', 'repeat');
    }
  };

  const applyCustomTheme = (imageUrl) => {
    document.documentElement.style.setProperty('--chat-bg', '#e5ddd5');
    document.documentElement.style.setProperty('--chat-pattern', `url("${imageUrl}")`);
    document.documentElement.style.setProperty('--chat-pattern-size', 'cover');
    document.documentElement.style.setProperty('--chat-pattern-position', 'center');
    document.documentElement.style.setProperty('--chat-pattern-repeat', 'no-repeat');
  };

  // Load saved theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('chatTheme');
    const savedCustomImage = localStorage.getItem('customChatWallpaper');
    
    if (savedTheme === 'custom' && savedCustomImage) {
      setChatTheme('custom');
      applyCustomTheme(savedCustomImage);
    } else if (savedTheme) {
      setChatTheme(savedTheme);
      applyTheme(savedTheme);
    }
  }, []);

  // Apply theme when chatTheme changes
  useEffect(() => {
    if (chatTheme === 'custom') {
      const savedImage = localStorage.getItem('customChatWallpaper');
      if (savedImage) {
        applyCustomTheme(savedImage);
      }
    } else {
      applyTheme(chatTheme);
    }
    localStorage.setItem('chatTheme', chatTheme);
  }, [chatTheme]);

  // Initialize Web Worker
  useEffect(() => {
    if (typeof window !== 'undefined' && window.Worker) {
      workerRef.current = new Worker(new URL('../utils/chatWorker.js', import.meta.url));
      
      workerRef.current.onmessage = async (e) => {
        if (e.data.progress !== undefined) {
          setLoadProgress(e.data.progress);
        }
        if (e.data.messages) {
          const parsedMessages = e.data.messages;
          setMessages(parsedMessages);
          setFilteredMessages(parsedMessages);
          setIsLoading(false);
          setLoadProgress(100);
          
          try {
            await saveChatToIndexedDB(parsedMessages, fileName);
          } catch (error) {
            console.error('Failed to save chat:', error);
          }
        }
      };
      
      workerRef.current.onerror = (error) => {
        console.error('Worker error:', error);
        setIsLoading(false);
      };
    }
    
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, [fileName]);

  // Load saved chat and starred messages
  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const savedChat = await loadChatFromIndexedDB();
        if (savedChat) {
          setMessages(savedChat.messages);
          setFilteredMessages(savedChat.messages);
          setFileName(savedChat.fileName);
        }
        
        const savedStarred = await loadStarredMessages();
        setStarredIds(savedStarred);
      } catch (error) {
        console.error('Error loading saved data:', error);
      } finally {
        setIsLoadingSaved(false);
      }
    };
    
    loadSavedData();
  }, []);

  // Dark mode toggle
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [darkMode]);

  // Keyboard shortcuts
  const handleShortcut = (action) => {
    switch(action) {
      case 'search':
        handleSearch();
        break;
      case 'filter':
        handleFilterToggle();
        break;
      case 'stats':
        handleStatsToggle();
        break;
      case 'darkmode':
        setDarkMode(prev => !prev);
        break;
      case 'export':
        handleExport('txt');
        break;
      case 'starred':
        handleStarredToggle();
        break;
      case 'summary':
        handleSummaryToggle();
        break;
      default:
        break;
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsLoading(true);
    setFileName(file.name);
    setLoadProgress(0);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const content = e.target.result;
      
      if (workerRef.current) {
        workerRef.current.postMessage(content);
      } else {
        import('../utils/chatParser').then(async module => {
          const parsedMessages = module.parseWhatsAppChat(content);
          setMessages(parsedMessages);
          setFilteredMessages(parsedMessages);
          setIsLoading(false);
          setLoadProgress(100);
          
          try {
            await saveChatToIndexedDB(parsedMessages, file.name);
          } catch (error) {
            console.error('Failed to save chat:', error);
          }
        });
      }
    };
    reader.readAsText(file);
  };

  const handleSendMessage = async (text) => {
    if (!text.trim()) return;
    
    const now = new Date();
    const newMessage = {
      id: Date.now(),
      date: now.toLocaleDateString('en-GB'),
      timestamp: now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }),
      sender: 'You',
      content: text,
      isSentByMe: true,
      isSystem: false
    };
    
    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    setFilteredMessages(updatedMessages);
    
    try {
      await saveChatToIndexedDB(updatedMessages, fileName);
    } catch (error) {
      console.error('Failed to update saved chat:', error);
    }
  };

  const handleFilter = (filterOptions) => {
    try {
      let filtered = [...messages];
      
      if (filterOptions.type === 'sent') {
        filtered = filtered.filter(msg => msg && msg.isSentByMe);
      } else if (filterOptions.type === 'received') {
        filtered = filtered.filter(msg => msg && !msg.isSentByMe && !msg.isSystem);
      } else if (filterOptions.type === 'system') {
        filtered = filtered.filter(msg => msg && msg.isSystem);
      }
      
      if (filterOptions.sender) {
        filtered = filtered.filter(msg => msg && msg.sender === filterOptions.sender);
      }
      
      setFilteredMessages(filtered);
    } catch (error) {
      console.error('Filter error:', error);
      setFilteredMessages(messages);
    }
  };

  const handleExport = (format) => {
    if (messages.length === 0) return;
    
    if (format === 'txt') {
      exportChatToFile(messages, fileName);
    } else if (format === 'pdf') {
      import('../utils/exportPDF').then(module => {
        module.exportChatToPDF(messages, fileName);
      });
    } else if (format === 'html') {
      exportChatAsHTML(messages, fileName);
    }
  };

  const handleBack = async () => {
    if (confirm('Close this chat? This will delete it from browser storage.')) {
      try {
        await deleteChatFromIndexedDB();
        setMessages([]);
        setFilteredMessages([]);
        setFileName('');
        setLoadProgress(0);
        closeAllFeatures();
      } catch (error) {
        console.error('Error deleting chat:', error);
      }
    }
  };

  // Star message handler
  const handleToggleStar = async (messageId) => {
    const updated = await toggleStarMessage(messageId, starredIds);
    setStarredIds(updated);
  };

  // Jump to message
  const handleJumpToMessage = (messageId) => {
    setShowStarred(false);
    setActiveFeature(null);
    
    setTimeout(() => {
      const messageElement = document.getElementById(`message-${messageId}`);
      if (messageElement) {
        messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        messageElement.classList.add('highlight-message');
        setTimeout(() => {
          messageElement.classList.remove('highlight-message');
        }, 2000);
      }
    }, 100);
  };

  // Feature toggle handlers
  const handleSearch = () => {
    if (activeFeature === 'search') {
      closeAllFeatures();
    } else {
      setActiveFeature('search');
      setShowSearch(true);
      setShowFilter(false);
      setShowStats(false);
      setShowStarred(false);
      setShowSummary(false);
      setShowTheme(false);
    }
  };

  const handleFilterToggle = () => {
    if (activeFeature === 'filter') {
      closeAllFeatures();
    } else {
      setActiveFeature('filter');
      setShowFilter(true);
      setShowSearch(false);
      setShowStats(false);
      setShowStarred(false);
      setShowSummary(false);
      setShowTheme(false);
    }
  };

  const handleStatsToggle = () => {
    if (activeFeature === 'stats') {
      closeAllFeatures();
    } else {
      setActiveFeature('stats');
      setShowStats(true);
      setShowSearch(false);
      setShowFilter(false);
      setShowStarred(false);
      setShowSummary(false);
      setShowTheme(false);
    }
  };

  const handleStarredToggle = () => {
    if (activeFeature === 'starred') {
      closeAllFeatures();
    } else {
      setActiveFeature('starred');
      setShowStarred(true);
      setShowSearch(false);
      setShowFilter(false);
      setShowStats(false);
      setShowSummary(false);
      setShowTheme(false);
    }
  };

  const handleSummaryToggle = () => {
    if (activeFeature === 'summary') {
      closeAllFeatures();
    } else {
      setActiveFeature('summary');
      setShowSummary(true);
      setShowSearch(false);
      setShowFilter(false);
      setShowStats(false);
      setShowStarred(false);
      setShowTheme(false);
    }
  };

  const handleThemeToggle = () => {
    if (activeFeature === 'theme') {
      closeAllFeatures();
    } else {
      setActiveFeature('theme');
      setShowTheme(true);
      setShowSearch(false);
      setShowFilter(false);
      setShowStats(false);
      setShowStarred(false);
      setShowSummary(false);
    }
  };

  const closeAllFeatures = () => {
    setActiveFeature(null);
    setShowSearch(false);
    setShowFilter(false);
    setShowStats(false);
    setShowStarred(false);
    setShowSummary(false);
    setShowTheme(false);
  };

  const getUniqueSenders = () => {
    const senders = new Set();
    messages.forEach(msg => {
      if (!msg.isSystem && msg.sender) {
        senders.add(msg.sender);
      }
    });
    return Array.from(senders);
  };

  if (isLoadingSaved) {
    return (
      <div className="app-container">
        <div className="upload-screen">
          <div className="upload-card">
            <div className="loading-spinner"></div>
            <h1>Loading...</h1>
            <p>Checking for saved chats</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <KeyboardShortcuts onShortcut={handleShortcut} />
      
      {messages.length === 0 && !isLoading ? (
        <div className="upload-screen">
          <div className="upload-card">
            <div className="whatsapp-logo">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="#25D366">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </div>
            <h1>WhatsApp Chat Viewer</h1>
            <p>Upload your WhatsApp chat export (.txt file)</p>
            
            <button 
              className="upload-button"
              onClick={() => fileInputRef.current.click()}
              disabled={isLoading}
            >
              Choose Chat File
            </button>
            
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
            
            <p className="file-hint">
              Your chat will be saved in this browser using IndexedDB
            </p>
            
            <div className="shortcuts-hint">
              <p>Keyboard Shortcuts:</p>
              <span>Ctrl+K: Search</span>
              <span>Ctrl+F: Filter</span>
              <span>Ctrl+S: Stats</span>
              <span>Ctrl+D: Dark Mode</span>
              <span>Ctrl+E: Export</span>
            </div>
          </div>
        </div>
      ) : isLoading ? (
        <div className="upload-screen">
          <div className="upload-card">
            <div className="loading-spinner"></div>
            <h1>Loading Chat</h1>
            <p>Processing your messages...</p>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${loadProgress}%` }}></div>
            </div>
            <p style={{ fontSize: '14px', color: '#25d366', fontWeight: 'bold' }}>
              {loadProgress}%
            </p>
          </div>
        </div>
      ) : (
        <div className="chat-app">
          {/* Search Feature */}
          {showSearch && activeFeature === 'search' && (
            <div className="feature-panel search-panel">
              <SearchBar 
                messages={messages}
                onSearchResults={(results) => {
                  if (results && results.length > 0) {
                    const resultMessages = results.map(r => r.message);
                    setFilteredMessages(resultMessages);
                  } else {
                    setFilteredMessages(messages);
                  }
                }}
                onClose={closeAllFeatures}
              />
            </div>
          )}

          {/* Filter Feature */}
          {showFilter && activeFeature === 'filter' && (
            <div className="feature-panel filter-panel">
              <FilterBar 
                onFilter={handleFilter}
                senders={getUniqueSenders()}
                onClose={closeAllFeatures}
              />
            </div>
          )}

          {/* Stats Feature */}
          {showStats && activeFeature === 'stats' && (
            <div className="stats-overlay">
              <div className="stats-container">
                <StatsDashboard messages={filteredMessages} />
                <button 
                  className="close-stats-btn"
                  onClick={closeAllFeatures}
                >
                  ✕ Close
                </button>
              </div>
            </div>
          )}

          {/* Starred Messages Feature */}
          {showStarred && activeFeature === 'starred' && (
            <div className="stats-overlay">
              <div className="stats-container">
                <StarredMessages 
                  messages={messages}
                  starredIds={starredIds}
                  onClose={closeAllFeatures}
                  onUnstar={handleToggleStar}
                  onJumpToMessage={handleJumpToMessage}
                />
              </div>
            </div>
          )}

          {/* Chat Summary Feature */}
          {showSummary && activeFeature === 'summary' && (
            <div className="stats-overlay">
              <div className="stats-container">
                <ChatSummary 
                  messages={filteredMessages}
                  onClose={closeAllFeatures}
                />
              </div>
            </div>
          )}

          {/* Theme Selector */}
          {showTheme && activeFeature === 'theme' && (
            <div className="stats-overlay">
              <div className="stats-container">
                <ThemeSelector 
                  currentTheme={chatTheme}
                  onSelectTheme={(themeId, customImage) => {
                    setChatTheme(themeId);
                    if (themeId === 'custom' && customImage) {
                      applyCustomTheme(customImage);
                      localStorage.setItem('customChatWallpaper', customImage);
                    } else {
                      applyTheme(themeId);
                    }
                    localStorage.setItem('chatTheme', themeId);
                  }}
                  onClose={closeAllFeatures}
                />
              </div>
            </div>
          )}

          <ChatHeader 
            fileName={fileName} 
            onBack={handleBack}
            onExport={handleExport}
            onSearch={handleSearch}
            onFilter={handleFilterToggle}
            onStats={handleStatsToggle}
            onToggleDarkMode={() => setDarkMode(!darkMode)}
            darkMode={darkMode}
            activeFeature={activeFeature}
            onCloseFeature={closeAllFeatures}
            onStarredMessages={handleStarredToggle}
            onChatSummary={handleSummaryToggle}
            onTheme={handleThemeToggle}
            starredCount={starredIds.length}
          />
          <ChatContainer 
            messages={filteredMessages} 
            starredIds={starredIds}
            onToggleStar={handleToggleStar}
          />
          <ChatInput onSendMessage={handleSendMessage} />
        </div>
      )}
    </div>
  );
}