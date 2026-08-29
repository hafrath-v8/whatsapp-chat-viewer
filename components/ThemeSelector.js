import React, { useState, useRef, useEffect } from 'react';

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

export default function ThemeSelector({ currentTheme, onSelectTheme, onClose }) {
  const [selectedTheme, setSelectedTheme] = useState(currentTheme || 'default');
  const [customImageUrl, setCustomImageUrl] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const savedImage = localStorage.getItem('customChatWallpaper');
    if (savedImage) {
      setCustomImageUrl(savedImage);
    }
  }, []);

  const handleThemeSelect = (themeId) => {
    setSelectedTheme(themeId);
    onSelectTheme(themeId, null);
  };

  const handleImageUpload = (event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    alert('Image size should be less than 5MB');
    return;
  }

  if (!file.type.startsWith('image/')) {
    alert('Please select an image file');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const imageUrl = e.target.result;
    setCustomImageUrl(imageUrl);
    setSelectedTheme('custom');
    
    try {
      localStorage.setItem('customChatWallpaper', imageUrl);
      localStorage.setItem('chatTheme', 'custom');
    } catch (error) {
      console.error('Error saving image:', error);
    }
    
    // Apply directly to the chat container
    const chatContainer = document.querySelector('.chat-container');
    if (chatContainer) {
      chatContainer.style.backgroundImage = `url("${imageUrl}")`;
      chatContainer.style.backgroundSize = 'cover';
      chatContainer.style.backgroundPosition = 'center';
      chatContainer.style.backgroundRepeat = 'no-repeat';
    }
    
    // Also set CSS variables
    document.documentElement.style.setProperty('--chat-pattern', `url("${imageUrl}")`);
    document.documentElement.style.setProperty('--chat-pattern-size', 'cover');
    document.documentElement.style.setProperty('--chat-pattern-position', 'center');
    document.documentElement.style.setProperty('--chat-pattern-repeat', 'no-repeat');
    
    onSelectTheme('custom', imageUrl);
  };
  reader.readAsDataURL(file);
};

  const handleRemoveCustomImage = () => {
    setCustomImageUrl(null);
    localStorage.removeItem('customChatWallpaper');
    setSelectedTheme('default');
    onSelectTheme('default', null);
  };

  return (
    <div className="theme-selector">
      <div className="theme-header">
        <h2>🎨 Chat Theme</h2>
        <button className="theme-close-btn" onClick={onClose}>✕</button>
      </div>

      <div className="theme-content">
        <div className="custom-image-section">
          <h3>🖼️ Custom Wallpaper</h3>
          <div className="custom-image-upload">
            {customImageUrl ? (
              <div className="custom-image-preview">
                <img src={customImageUrl} alt="Custom wallpaper" />
                <div className="custom-image-actions">
                  <button 
                    className="change-image-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Change
                  </button>
                  <button 
                    className="remove-image-btn"
                    onClick={handleRemoveCustomImage}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <button 
                className="upload-image-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <span className="upload-icon">📁</span>
                <span>Upload Image</span>
                <small>PNG, JPG, GIF up to 5MB</small>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
          </div>
        </div>

        <div className="preset-themes-section">
          <h3>🎨 Preset Themes</h3>
          <div className="theme-grid">
            {THEMES.map((theme) => (
              <div
                key={theme.id}
                className={`theme-option ${selectedTheme === theme.id ? 'selected' : ''}`}
                onClick={() => handleThemeSelect(theme.id)}
              >
                <div 
                  className="theme-preview"
                  style={{ 
                    background: theme.background,
                    backgroundImage: PATTERNS[theme.pattern]
                  }}
                >
                  <div className="theme-preview-bubble sent">Hello</div>
                  <div className="theme-preview-bubble received">Hi!</div>
                </div>
                <span className="theme-name">{theme.name}</span>
                {selectedTheme === theme.id && (
                  <div className="theme-check">✓</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}