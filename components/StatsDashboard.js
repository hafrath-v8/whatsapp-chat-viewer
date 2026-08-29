import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Doughnut, Bar, Line, Pie } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const COLORS = ['#25d366', '#34b7f1', '#ff9800', '#e91e63', '#9c27b0', '#f44336', '#00bcd4', '#ff5722', '#4caf50', '#795548'];

export default function StatsDashboard({ messages, onClose }) {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (messages && messages.length > 0) {
      setTimeout(() => {
        const calculatedStats = calculateStats(messages);
        setStats(calculatedStats);
        setIsLoading(false);
      }, 100);
    }
  }, [messages]);

  function calculateStats(messages) {
    const totalMessages = messages.filter(m => !m.isSystem).length;
    const sentByMe = messages.filter(m => m.isSentByMe).length;
    const received = messages.filter(m => !m.isSentByMe && !m.isSystem).length;
    const systemMessages = messages.filter(m => m.isSystem).length;

    const senderStats = {};
    messages.forEach(msg => {
      if (!msg.isSystem && msg.sender) {
        senderStats[msg.sender] = (senderStats[msg.sender] || 0) + 1;
      }
    });

    const dateStats = {};
    messages.forEach(msg => {
      if (!msg.isSystem && msg.date) {
        dateStats[msg.date] = (dateStats[msg.date] || 0) + 1;
      }
    });

    const hourStats = {};
    messages.forEach(msg => {
      if (!msg.isSystem && msg.timestamp) {
        const hour = msg.timestamp.split(':')[0];
        hourStats[hour] = (hourStats[hour] || 0) + 1;
      }
    });

    const dayOfWeekStats = {};
    messages.forEach(msg => {
      if (!msg.isSystem && msg.date) {
        const [day, month, year] = msg.date.split('/');
        const date = new Date(year, month - 1, day);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
        dayOfWeekStats[dayName] = (dayOfWeekStats[dayName] || 0) + 1;
      }
    });

    const mostActiveDay = Object.entries(dateStats).sort((a, b) => b[1] - a[1])[0];
    const mostActiveHour = Object.entries(hourStats).sort((a, b) => b[1] - a[1])[0];

    const totalLength = messages.filter(m => !m.isSystem && m.content).reduce((sum, msg) => sum + msg.content.length, 0);
    const avgLength = totalMessages > 0 ? Math.round(totalLength / totalMessages) : 0;

    const validMessages = messages.filter(m => !m.isSystem && m.content);
    const longestMessage = validMessages.length > 0 ? validMessages.sort((a, b) => b.content.length - a.content.length)[0] : null;
    const shortestMessage = validMessages.length > 0 ? validMessages.filter(m => m.content.length > 0).sort((a, b) => a.content.length - b.content.length)[0] : null;

    const emojiRegex = /[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu;
    const emojiStats = {};
    messages.forEach(msg => {
      if (!msg.isSystem && msg.content) {
        const emojis = msg.content.match(emojiRegex);
        if (emojis) {
          emojis.forEach(emoji => {
            emojiStats[emoji] = (emojiStats[emoji] || 0) + 1;
          });
        }
      }
    });
    const topEmojis = Object.entries(emojiStats).sort((a, b) => b[1] - a[1]).slice(0, 10);

    const responseTimes = [];
    let lastMessageTime = null;
    let lastSender = null;
    messages.filter(m => !m.isSystem && m.timestamp).forEach(msg => {
      if (lastMessageTime && lastSender && msg.sender !== lastSender) {
        const [hours, minutes] = msg.timestamp.split(':').map(Number);
        const msgTime = hours * 60 + minutes;
        const [lastHours, lastMinutes] = lastMessageTime.split(':').map(Number);
        const lastTime = lastHours * 60 + lastMinutes;
        let diff = msgTime - lastTime;
        if (diff < 0) diff += 24 * 60;
        responseTimes.push(diff);
      }
      lastMessageTime = msg.timestamp;
      lastSender = msg.sender;
    });
    const avgResponse = responseTimes.length > 0 ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length) : 0;
    const fastestResponse = responseTimes.length > 0 ? Math.min(...responseTimes) : 0;
    const slowestResponse = responseTimes.length > 0 ? Math.max(...responseTimes) : 0;

    const conversationStarters = {};
    let lastConvTime = null;
    const GAP_THRESHOLD = 60;
    messages.filter(m => !m.isSystem && m.timestamp).forEach(msg => {
      if (lastConvTime) {
        const [hours, minutes] = msg.timestamp.split(':').map(Number);
        const msgTime = hours * 60 + minutes;
        const [lastHours, lastMinutes] = lastConvTime.split(':').map(Number);
        const lastTime = lastHours * 60 + lastMinutes;
        let diff = msgTime - lastTime;
        if (diff < 0) diff += 24 * 60;
        if (diff > GAP_THRESHOLD) {
          conversationStarters[msg.sender] = (conversationStarters[msg.sender] || 0) + 1;
        }
      } else {
        conversationStarters[msg.sender] = (conversationStarters[msg.sender] || 0) + 1;
      }
      lastConvTime = msg.timestamp;
    });

    const mediaBreakdown = { images: 0, videos: 0, audio: 0, documents: 0, locations: 0, contacts: 0, stickers: 0, gifs: 0 };
    messages.forEach(msg => {
      if (!msg.content) return;
      const content = msg.content.toLowerCase();
      if (content.includes('image') || content.includes('img-') || content.includes('.jpg') || content.includes('.png')) mediaBreakdown.images++;
      if (content.includes('video') || content.includes('vid-') || content.includes('.mp4')) mediaBreakdown.videos++;
      if (content.includes('audio') || content.includes('aud-') || content.includes('.mp3')) mediaBreakdown.audio++;
      if (content.includes('document') || content.includes('doc-') || content.includes('.pdf')) mediaBreakdown.documents++;
      if (content.includes('location')) mediaBreakdown.locations++;
      if (content.includes('contact') || content.includes('vcard')) mediaBreakdown.contacts++;
      if (content.includes('sticker') || content.includes('stk-')) mediaBreakdown.stickers++;
      if (content.includes('gif')) mediaBreakdown.gifs++;
    });

    const stopWords = new Set(['the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was', 'one', 'our', 'out', 'has', 'his', 'they', 'she', 'will', 'would', 'there', 'their', 'what', 'about', 'which', 'when', 'make', 'like', 'time', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us']);
    const wordStats = {};
    messages.forEach(msg => {
      if (!msg.isSystem && msg.content) {
        msg.content.toLowerCase().split(/\s+/).forEach(word => {
          word = word.replace(/[^\w\u0600-\u06FF]/g, '');
          if (word.length > 2 && !stopWords.has(word)) {
            wordStats[word] = (wordStats[word] || 0) + 1;
          }
        });
      }
    });
    const topWords = Object.entries(wordStats).sort((a, b) => b[1] - a[1]).slice(0, 15);

    const lengthDistribution = { veryShort: 0, short: 0, medium: 0, long: 0, veryLong: 0 };
    messages.filter(m => !m.isSystem && m.content).forEach(msg => {
      const len = msg.content.length;
      if (len <= 10) lengthDistribution.veryShort++;
      else if (len <= 50) lengthDistribution.short++;
      else if (len <= 100) lengthDistribution.medium++;
      else if (len <= 500) lengthDistribution.long++;
      else lengthDistribution.veryLong++;
    });

    const totalDays = Object.keys(dateStats).length;

    return {
      totalMessages, sentByMe, received, systemMessages, senderStats,
      mostActiveDay, mostActiveHour, avgLength, topEmojis, totalDays,
      avgResponse, fastestResponse, slowestResponse, conversationStarters,
      mediaBreakdown, topWords, lengthDistribution, longestMessage,
      shortestMessage, dayOfWeekStats, hourStats, dateStats
    };
  }

  if (isLoading) {
    return (
      <div className="stats-polished">
        <div className="sp-loading">
          <div className="loading-spinner"></div>
          <h3>Calculating Statistics...</h3>
          <p>Processing {messages?.length?.toLocaleString() || 0} messages</p>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  // Chart Data
  const senderChartData = {
    labels: Object.keys(stats.senderStats),
    datasets: [{
      data: Object.values(stats.senderStats),
      backgroundColor: Object.keys(stats.senderStats).map((_, i) => COLORS[i % COLORS.length]),
      borderWidth: 2,
      borderColor: '#fff',
    }]
  };

  const hourChartData = {
    labels: Object.keys(stats.hourStats).sort((a, b) => a - b).map(h => formatHourLabel(h)),
    datasets: [{
      label: 'Messages',
      data: Object.keys(stats.hourStats).sort((a, b) => a - b).map(h => stats.hourStats[h]),
      backgroundColor: 'rgba(37, 211, 102, 0.7)',
      borderColor: '#25d366',
      borderWidth: 1,
      borderRadius: 4,
    }]
  };

  const mediaChartData = {
    labels: Object.keys(stats.mediaBreakdown).filter(k => stats.mediaBreakdown[k] > 0).map(k => k.charAt(0).toUpperCase() + k.slice(1)),
    datasets: [{
      data: Object.keys(stats.mediaBreakdown).filter(k => stats.mediaBreakdown[k] > 0).map(k => stats.mediaBreakdown[k]),
      backgroundColor: COLORS,
      borderWidth: 2,
      borderColor: '#fff',
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { padding: 10, usePointStyle: true, font: { size: 10 } } },
    },
  };

  return (
    <div className="stats-polished">
      <div className="sp-header">
        <div className="sp-header-top">
          <button className="sp-close-btn" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <div className="sp-title">
            <h2>📊 Statistics</h2>
            <span>Chat Analytics</span>
          </div>
        </div>
        <div className="sp-tabs">
          <button className={`sp-tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>📊 Overview</button>
          <button className={`sp-tab ${activeTab === 'senders' ? 'active' : ''}`} onClick={() => setActiveTab('senders')}>👤 Senders</button>
          <button className={`sp-tab ${activeTab === 'activity' ? 'active' : ''}`} onClick={() => setActiveTab('activity')}>📈 Activity</button>
          <button className={`sp-tab ${activeTab === 'timing' ? 'active' : ''}`} onClick={() => setActiveTab('timing')}>⏱️ Timing</button>
          <button className={`sp-tab ${activeTab === 'words' ? 'active' : ''}`} onClick={() => setActiveTab('words')}>📝 Words</button>
          <button className={`sp-tab ${activeTab === 'media' ? 'active' : ''}`} onClick={() => setActiveTab('media')}>📎 Media</button>
        </div>
      </div>

      <div className="sp-content">
        {activeTab === 'overview' && (
          <div className="sp-overview">
            <div className="sp-stats-grid">
              <div className="sp-stat-card"><div className="sp-stat-icon">💬</div><div className="sp-stat-value">{stats.totalMessages.toLocaleString()}</div><div className="sp-stat-label">Total</div></div>
              <div className="sp-stat-card"><div className="sp-stat-icon">📤</div><div className="sp-stat-value">{stats.sentByMe.toLocaleString()}</div><div className="sp-stat-label">Sent</div></div>
              <div className="sp-stat-card"><div className="sp-stat-icon">📥</div><div className="sp-stat-value">{stats.received.toLocaleString()}</div><div className="sp-stat-label">Received</div></div>
              <div className="sp-stat-card"><div className="sp-stat-icon">📅</div><div className="sp-stat-value">{stats.totalDays}</div><div className="sp-stat-label">Days</div></div>
            </div>

            {/* Sender Distribution Chart */}
            <div className="chart-container">
              <Doughnut data={senderChartData} options={chartOptions} />
            </div>

            <div className="sp-highlight-card">
              <div className="sp-highlight-header"><span>⚡</span><h4>Quick Insights</h4></div>
              <div className="sp-highlight-row"><span>Average Message Length</span><strong>{stats.avgLength} chars</strong></div>
              <div className="sp-highlight-row"><span>Average Response Time</span><strong>{stats.avgResponse} min</strong></div>
              <div className="sp-highlight-row"><span>System Messages</span><strong>{stats.systemMessages}</strong></div>
            </div>

            {stats.topEmojis.length > 0 && (
              <div className="sp-emoji-section">
                <h4>😊 Top Emojis</h4>
                <div className="sp-emoji-grid">
                  {stats.topEmojis.map(([emoji, count]) => (
                    <div key={emoji} className="sp-emoji-item"><span className="sp-emoji">{emoji}</span><span className="sp-emoji-count">{count}</span></div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'senders' && (
          <div className="sp-senders">
            <h4>Messages per Sender</h4>
            {Object.entries(stats.senderStats).map(([sender, count]) => {
              const percentage = ((count / stats.totalMessages) * 100).toFixed(1);
              return (
                <div key={sender} className="sp-sender-card">
                  <div className="sp-sender-header">
                    <div className="sp-sender-info">
                      <div className="sp-sender-avatar" style={{ background: getColorForSender(sender) }}>{sender.charAt(0).toUpperCase()}</div>
                      <span className="sp-sender-name">{sender}</span>
                    </div>
                    <div className="sp-sender-count"><strong>{count.toLocaleString()}</strong><span>{percentage}%</span></div>
                  </div>
                  <div className="sp-progress-bar"><div className="sp-progress-fill" style={{ width: `${percentage}%`, background: getColorForSender(sender) }} /></div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="sp-activity">
            {/* Hourly Chart */}
            <div className="chart-container">
              <Bar data={hourChartData} options={{ ...chartOptions, plugins: { legend: { display: false } } }} />
            </div>

            {stats.mostActiveDay && (
              <div className="sp-activity-card">
                <div className="sp-activity-icon">🔥</div>
                <div className="sp-activity-info"><strong>Most Active Day</strong><p>{formatDate(stats.mostActiveDay[0])}</p><span>{stats.mostActiveDay[1].toLocaleString()} messages</span></div>
              </div>
            )}

            {stats.mostActiveHour && (
              <div className="sp-activity-card">
                <div className="sp-activity-icon">⏰</div>
                <div className="sp-activity-info"><strong>Most Active Hour</strong><p>{formatHour(stats.mostActiveHour[0])}</p><span>{stats.mostActiveHour[1].toLocaleString()} messages</span></div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'timing' && (
          <div className="sp-timing">
            <div className="sp-timing-grid">
              <div className="sp-timing-card"><span>Average</span><strong>{stats.avgResponse} min</strong></div>
              <div className="sp-timing-card"><span>Fastest</span><strong>{stats.fastestResponse} min</strong></div>
              <div className="sp-timing-card"><span>Slowest</span><strong>{stats.slowestResponse} min</strong></div>
            </div>

            <h4>Message Length Distribution</h4>
            <div className="sp-length-dist">
              {Object.entries({ '1-10': stats.lengthDistribution.veryShort, '11-50': stats.lengthDistribution.short, '51-100': stats.lengthDistribution.medium, '101-500': stats.lengthDistribution.long, '500+': stats.lengthDistribution.veryLong }).map(([label, count]) => (
                <div key={label} className="sp-length-item">
                  <span>{label}</span>
                  <div className="sp-length-bar"><div className="sp-length-fill" style={{ width: `${(count / stats.totalMessages) * 100}%` }} /></div>
                  <strong>{count}</strong>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'words' && (
          <div className="sp-words">
            <h4>📝 Most Used Words</h4>
            {stats.topWords.length > 0 ? (
              <div className="sp-word-list">
                {stats.topWords.map(([word, count]) => (
                  <div key={word} className="sp-word-item">
                    <span className="sp-word">{word}</span>
                    <div className="sp-word-bar"><div className="sp-word-fill" style={{ width: `${(count / stats.topWords[0][1]) * 100}%` }} /></div>
                    <span className="sp-word-count">{count}</span>
                  </div>
                ))}
              </div>
            ) : <p className="sp-empty-text">No words found</p>}
          </div>
        )}

        {activeTab === 'media' && (
          <div className="sp-media">
            {/* Media Pie Chart */}
            <div className="chart-container">
              <Pie data={mediaChartData} options={chartOptions} />
            </div>

            <div className="sp-media-grid">
              {Object.entries(stats.mediaBreakdown).map(([type, count]) => (
                <div key={type} className="sp-media-card">
                  <span className="sp-media-icon">{getMediaIcon(type)}</span>
                  <span className="sp-media-count">{count}</span>
                  <span className="sp-media-label">{type}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [day, month, year] = dateStr.split('/');
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function formatHour(hour) {
  const h = parseInt(hour);
  if (h === 0) return '12:00 AM';
  if (h < 12) return `${h}:00 AM`;
  if (h === 12) return '12:00 PM';
  return `${h - 12}:00 PM`;
}

function formatHourLabel(hour) {
  const h = parseInt(hour);
  if (h === 0) return '12AM';
  if (h < 12) return `${h}AM`;
  if (h === 12) return '12PM';
  return `${h - 12}PM`;
}

function getColorForSender(sender) {
  const colors = ['#25d366', '#34b7f1', '#ff9800', '#e91e63', '#9c27b0', '#f44336', '#00bcd4', '#ff5722'];
  let hash = 0;
  for (let i = 0; i < sender.length; i++) {
    hash = sender.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

function getMediaIcon(type) {
  const icons = { images: '🖼️', videos: '🎬', audio: '🎵', documents: '📄', locations: '📍', contacts: '👤', stickers: '🎨', gifs: '🎞️' };
  return icons[type] || '📎';
}