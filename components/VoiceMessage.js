import React, { useState, useRef, useEffect } from 'react';

export default function VoiceMessage({ duration, audioUrl, onAudioUpload }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(duration || 0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [volume, setVolume] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [waveformData, setWaveformData] = useState([]);
  const audioRef = useRef(null);
  const fileInputRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Generate random waveform data for visualization
  useEffect(() => {
    const generateWaveform = () => {
      const bars = [];
      for (let i = 0; i < 30; i++) {
        bars.push(Math.random() * 30 + 5);
      }
      setWaveformData(bars);
    };
    generateWaveform();
  }, []);

  // Update current time while playing
  useEffect(() => {
    if (isPlaying) {
      const updateTime = () => {
        if (audioRef.current) {
          setCurrentTime(audioRef.current.currentTime);
          animationFrameRef.current = requestAnimationFrame(updateTime);
        }
      };
      animationFrameRef.current = requestAnimationFrame(updateTime);
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(err => {
        setError('Unable to play audio');
        console.error('Playback error:', err);
      });
    }
    setIsPlaying(!isPlaying);
  };

  const handleAudioUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);

    if (onAudioUpload) {
      onAudioUpload(file);
    }

    const url = URL.createObjectURL(file);
    if (audioRef.current) {
      audioRef.current.src = url;
      audioRef.current.load();
    }
    
    setIsLoading(false);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setTotalDuration(audioRef.current.duration);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  const handleSeek = (e) => {
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    if (audioRef.current && totalDuration) {
      audioRef.current.currentTime = percentage * totalDuration;
      setCurrentTime(percentage * totalDuration);
    }
  };

  const handlePlaybackRateChange = () => {
    const rates = [1, 1.5, 2];
    const currentIndex = rates.indexOf(playbackRate);
    const nextRate = rates[(currentIndex + 1) % rates.length];
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    if (!totalDuration) return 0;
    return (currentTime / totalDuration) * 100;
  };

  return (
    <div className="voice-message">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onError={() => setError('Error loading audio')}
        style={{ display: 'none' }}
      />

      {error && (
        <div className="audio-error">
          <span>⚠️ {error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <div className="voice-message-container">
        <div className="voice-message-header">
          <button 
            className="play-btn" 
            onClick={togglePlay}
            disabled={isLoading}
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isLoading ? (
              <div className="mini-spinner"></div>
            ) : isPlaying ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1"/>
                <rect x="14" y="4" width="4" height="16" rx="1"/>
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
              </svg>
            )}
          </button>

          <div className="voice-message-body">
            <div className="waveform-container" onClick={handleSeek}>
              {waveformData.map((height, index) => {
                const isPlayed = (index / waveformData.length) * 100 <= getProgress();
                return (
                  <div
                    key={index}
                    className={`waveform-bar ${isPlayed ? 'played' : ''}`}
                    style={{ height: `${height}px` }}
                  />
                );
              })}
              <div 
                className="progress-indicator" 
                style={{ left: `${getProgress()}%` }}
              />
            </div>

            <div className="voice-message-info">
              <span className="time-display">
                {formatTime(currentTime)} / {formatTime(totalDuration || duration)}
              </span>
              <button 
                className="playback-rate-btn"
                onClick={handlePlaybackRateChange}
                title="Change playback speed"
              >
                {playbackRate}x
              </button>
            </div>
          </div>
        </div>

        <div className="voice-message-controls">
          <div className="volume-control">
            <span className="volume-icon">
              {volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={handleVolumeChange}
              className="volume-slider"
            />
          </div>

          <button 
            className="upload-audio-btn"
            onClick={() => fileInputRef.current?.click()}
            title="Upload audio file"
          >
            📁 Upload
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleAudioUpload}
            style={{ display: 'none' }}
          />
        </div>
      </div>
    </div>
  );
}