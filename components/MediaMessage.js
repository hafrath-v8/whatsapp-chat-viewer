import React, { useState, useRef, useEffect } from 'react';

// Main media message component that detects and renders different media types
export default function MediaMessage({ message, isSentByMe }) {
  const mediaType = detectMediaType(message.content);
  
  if (!mediaType) return null;
  
  switch (mediaType.type) {
    case 'image':
      return <ImageMessage message={message} isSentByMe={isSentByMe} mediaInfo={mediaType} />;
    case 'video':
      return <VideoMessage message={message} isSentByMe={isSentByMe} mediaInfo={mediaType} />;
    case 'audio':
      return <AudioMessage message={message} isSentByMe={isSentByMe} mediaInfo={mediaType} />;
    case 'document':
      return <DocumentMessage message={message} isSentByMe={isSentByMe} mediaInfo={mediaType} />;
    case 'location':
      return <LocationMessage message={message} isSentByMe={isSentByMe} mediaInfo={mediaType} />;
    case 'contact':
      return <ContactCard message={message} isSentByMe={isSentByMe} mediaInfo={mediaType} />;
    case 'sticker':
      return <StickerMessage message={message} isSentByMe={isSentByMe} mediaInfo={mediaType} />;
    case 'gif':
      return <GifMessage message={message} isSentByMe={isSentByMe} mediaInfo={mediaType} />;
    default:
      return null;
  }
}

// Detect media type from message content
function detectMediaType(content) {
  if (!content) return null;
  
  // Image detection
  if (content.includes('image omitted') || content.includes('IMG-') || 
      content.includes('.jpg') || content.includes('.jpeg') || 
      content.includes('.png') || content.includes('.webp')) {
    return { type: 'image', description: 'Photo' };
  }
  
  // Video detection
  if (content.includes('video omitted') || content.includes('VID-') || 
      content.includes('.mp4') || content.includes('.mov') || 
      content.includes('.avi')) {
    return { type: 'video', description: 'Video' };
  }
  
  // Audio detection
  if (content.includes('audio omitted') || content.includes('AUD-') || 
      content.includes('.mp3') || content.includes('.ogg') || 
      content.includes('.m4a') || content.includes('.wav')) {
    return { type: 'audio', description: 'Audio' };
  }
  
  // Document detection
  if (content.includes('document omitted') || content.includes('DOC-') || 
      content.includes('.pdf') || content.includes('.doc') || 
      content.includes('.txt') || content.includes('.xls') ||
      content.includes('.ppt')) {
    return { type: 'document', description: 'Document' };
  }
  
  // Location detection
  if (content.includes('location:') || content.includes('maps.google') || 
      content.includes('📍') || content.includes('Live location')) {
    return { type: 'location', description: 'Location' };
  }
  
  // Contact card detection
  if (content.includes('contact card') || content.includes('vCard') || 
      content.includes('VCARD') || content.includes('Contact:')) {
    return { type: 'contact', description: 'Contact' };
  }
  
  // Sticker detection
  if (content.includes('sticker omitted') || content.includes('STK-') || 
      content.includes('Sticker')) {
    return { type: 'sticker', description: 'Sticker' };
  }
  
  // GIF detection
  if (content.includes('GIF omitted') || content.includes('GIF-') || 
      content.includes('.gif')) {
    return { type: 'gif', description: 'GIF' };
  }
  
  return null;
}

// Image Message Component
function ImageMessage({ message, isSentByMe, mediaInfo }) {
  const [imageError, setImageError] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const fileInputRef = useRef(null);
  
  // Try to load image if file path is available
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImageUrl(url);
      setImageError(false);
    }
  };
  
  return (
    <div className={`media-message image-message ${isSentByMe ? 'sent' : 'received'}`}>
      <div className="media-content">
        {imageUrl && !imageError ? (
          <div className="image-container">
            <img 
              src={imageUrl} 
              alt="Message" 
              className="message-image"
              onClick={() => window.open(imageUrl, '_blank')}
              onError={() => setImageError(true)}
            />
          </div>
        ) : (
          <div className="media-placeholder" onClick={() => fileInputRef.current?.click()}>
            <div className="media-icon">🖼️</div>
            <div className="media-text">
              <strong>{mediaInfo.description}</strong>
              <p>Click to add image</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
          </div>
        )}
        <div className="media-caption">{message.content.replace(/image omitted|IMG-.*?\.(jpg|jpeg|png|webp)/gi, '').trim()}</div>
        <MessageMeta message={message} isSentByMe={isSentByMe} />
      </div>
    </div>
  );
}

// Video Message Component
function VideoMessage({ message, isSentByMe, mediaInfo }) {
  const [videoUrl, setVideoUrl] = useState(null);
  const fileInputRef = useRef(null);
  
  const handleVideoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
    }
  };
  
  return (
    <div className={`media-message video-message ${isSentByMe ? 'sent' : 'received'}`}>
      <div className="media-content">
        {videoUrl ? (
          <div className="video-container">
            <video 
              src={videoUrl} 
              controls 
              className="message-video"
              poster="/video-placeholder.jpg"
            />
          </div>
        ) : (
          <div className="media-placeholder video-placeholder" onClick={() => fileInputRef.current?.click()}>
            <div className="media-icon">🎬</div>
            <div className="media-text">
              <strong>{mediaInfo.description}</strong>
              <p>Click to add video</p>
            </div>
            <div className="play-button">▶️</div>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleVideoUpload}
              style={{ display: 'none' }}
            />
          </div>
        )}
        <MessageMeta message={message} isSentByMe={isSentByMe} />
      </div>
    </div>
  );
}

// Audio Message Component
function AudioMessage({ message, isSentByMe, mediaInfo }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioUrl, setAudioUrl] = useState(null);
  const audioRef = useRef(null);
  const fileInputRef = useRef(null);
  
  const handleAudioUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAudioUrl(url);
    }
  };
  
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };
  
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };
  
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };
  
  return (
    <div className={`media-message audio-message ${isSentByMe ? 'sent' : 'received'}`}>
      <div className="media-content">
        <div className="audio-player">
          {audioUrl ? (
            <>
              <button className="audio-play-btn" onClick={togglePlay}>
                {isPlaying ? '⏸️' : '▶️'}
              </button>
              <div className="audio-progress">
                <div className="audio-waveform">
                  {[...Array(30)].map((_, i) => (
                    <div 
                      key={i} 
                      className="waveform-bar" 
                      style={{ 
                        height: `${Math.random() * 30 + 5}px`,
                        animationDelay: `${i * 0.1}s`
                      }}
                    />
                  ))}
                </div>
                <div className="audio-time">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </div>
              </div>
              <audio 
                ref={audioRef}
                src={audioUrl}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
              />
            </>
          ) : (
            <div className="audio-placeholder" onClick={() => fileInputRef.current?.click()}>
              <div className="media-icon">🎵</div>
              <div className="media-text">
                <strong>{mediaInfo.description}</strong>
                <p>Click to add audio</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleAudioUpload}
                style={{ display: 'none' }}
              />
            </div>
          )}
        </div>
        <MessageMeta message={message} isSentByMe={isSentByMe} />
      </div>
    </div>
  );
}

// Document Message Component
function DocumentMessage({ message, isSentByMe, mediaInfo }) {
  const [documentUrl, setDocumentUrl] = useState(null);
  const [documentName, setDocumentName] = useState('');
  const fileInputRef = useRef(null);
  
  const handleDocumentUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setDocumentUrl(url);
      setDocumentName(file.name);
    }
  };
  
  const getFileIcon = (fileName) => {
    if (fileName.endsWith('.pdf')) return '📄';
    if (fileName.endsWith('.doc') || fileName.endsWith('.docx')) return '📝';
    if (fileName.endsWith('.xls') || fileName.endsWith('.xlsx')) return '📊';
    if (fileName.endsWith('.ppt') || fileName.endsWith('.pptx')) return '📽️';
    if (fileName.endsWith('.txt')) return '📃';
    return '📎';
  };
  
  return (
    <div className={`media-message document-message ${isSentByMe ? 'sent' : 'received'}`}>
      <div className="media-content">
        <div className="document-card" onClick={() => documentUrl ? window.open(documentUrl) : fileInputRef.current?.click()}>
          <div className="document-icon">{documentName ? getFileIcon(documentName) : '📄'}</div>
          <div className="document-info">
            <strong>{documentName || 'Document'}</strong>
            <p>{documentName ? formatFileSize(0) : 'Click to add file'}</p>
          </div>
          {!documentUrl && (
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleDocumentUpload}
              style={{ display: 'none' }}
            />
          )}
        </div>
        <MessageMeta message={message} isSentByMe={isSentByMe} />
      </div>
    </div>
  );
}

// Location Message Component
function LocationMessage({ message, isSentByMe, mediaInfo }) {
  const [showMap, setShowMap] = useState(false);
  
  const extractLocation = (content) => {
    // Try to extract coordinates or location name
    const coordMatch = content.match(/(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
    if (coordMatch) {
      return { lat: coordMatch[1], lng: coordMatch[2] };
    }
    return { locationName: content.replace(/location:|📍/gi, '').trim() };
  };
  
  const location = extractLocation(message.content);
  
  return (
    <div className={`media-message location-message ${isSentByMe ? 'sent' : 'received'}`}>
      <div className="media-content">
        <div className="location-card" onClick={() => setShowMap(!showMap)}>
          <div className="map-placeholder">
            {showMap ? (
              <div className="map-container">
                {location.lat && location.lng ? (
                  <iframe
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${location.lng-0.01}%2C${location.lat-0.01}%2C${location.lng+0.01}%2C${location.lat+0.01}&layer=mapnik&marker=${location.lat}%2C${location.lng}`}
                    width="100%"
                    height="200"
                    style={{ border: 'none' }}
                    loading="lazy"
                  />
                ) : (
                  <div className="map-fallback">
                    <div className="media-icon">📍</div>
                    <p>{location.locationName || 'Location'}</p>
                    <a 
                      href={`https://www.google.com/maps/search/${encodeURIComponent(location.locationName || '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open in Google Maps
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div className="map-thumbnail">
                <div className="media-icon">🗺️</div>
                <p>{location.locationName || 'Location'}</p>
                <span>Click to view map</span>
              </div>
            )}
          </div>
        </div>
        <MessageMeta message={message} isSentByMe={isSentByMe} />
      </div>
    </div>
  );
}

// Contact Card Component
function ContactCard({ message, isSentByMe, mediaInfo }) {
  const contactName = message.content.replace(/contact card|vCard|VCARD|Contact:/gi, '').trim();
  
  return (
    <div className={`media-message contact-message ${isSentByMe ? 'sent' : 'received'}`}>
      <div className="media-content">
        <div className="contact-card">
          <div className="contact-avatar">
            {contactName.charAt(0).toUpperCase() || '👤'}
          </div>
          <div className="contact-info">
            <strong>{contactName || 'Contact'}</strong>
            <button className="save-contact-btn">Save Contact</button>
          </div>
        </div>
        <MessageMeta message={message} isSentByMe={isSentByMe} />
      </div>
    </div>
  );
}

// Sticker Message Component
function StickerMessage({ message, isSentByMe, mediaInfo }) {
  const [stickerUrl, setStickerUrl] = useState(null);
  const fileInputRef = useRef(null);
  
  const handleStickerUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setStickerUrl(url);
    }
  };
  
  return (
    <div className={`media-message sticker-message ${isSentByMe ? 'sent' : 'received'}`}>
      {stickerUrl ? (
        <img 
          src={stickerUrl} 
          alt="Sticker" 
          className="sticker-image"
          onClick={() => fileInputRef.current?.click()}
        />
      ) : (
        <div className="sticker-placeholder" onClick={() => fileInputRef.current?.click()}>
          <div className="media-icon">🎨</div>
          <p>Sticker</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleStickerUpload}
            style={{ display: 'none' }}
          />
        </div>
      )}
      <MessageMeta message={message} isSentByMe={isSentByMe} />
    </div>
  );
}

// GIF Message Component
function GifMessage({ message, isSentByMe, mediaInfo }) {
  const [gifUrl, setGifUrl] = useState(null);
  const fileInputRef = useRef(null);
  
  const handleGifUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setGifUrl(url);
    }
  };
  
  return (
    <div className={`media-message gif-message ${isSentByMe ? 'sent' : 'received'}`}>
      {gifUrl ? (
        <img 
          src={gifUrl} 
          alt="GIF" 
          className="gif-image"
          onClick={() => fileInputRef.current?.click()}
        />
      ) : (
        <div className="gif-placeholder" onClick={() => fileInputRef.current?.click()}>
          <div className="media-icon">🎞️</div>
          <p>GIF</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/gif"
            onChange={handleGifUpload}
            style={{ display: 'none' }}
          />
        </div>
      )}
      <MessageMeta message={message} isSentByMe={isSentByMe} />
    </div>
  );
}

// Message Meta (timestamp and ticks)
function MessageMeta({ message, isSentByMe }) {
  return (
    <div className="message-meta">
      <span className="timestamp">{message.timestamp}</span>
      {isSentByMe && <span className="tick read">✓✓</span>}
    </div>
  );
}

// Utility functions
function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatFileSize(bytes) {
  if (bytes === 0) return 'Unknown size';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}