import React, { useMemo } from 'react';

export default function StatsDashboard({ messages }) {
  const stats = useMemo(() => {
    if (!messages || messages.length === 0) return null;

    const totalMessages = messages.filter(m => !m.isSystem).length;
    const systemMessages = messages.filter(m => m.isSystem).length;
    const sentByMe = messages.filter(m => m.isSentByMe).length;
    const received = messages.filter(m => !m.isSentByMe && !m.isSystem).length;

    // Messages per sender
    const senderStats = {};
    messages.forEach(msg => {
      if (!msg.isSystem) {
        senderStats[msg.sender] = (senderStats[msg.sender] || 0) + 1;
      }
    });

    // Messages per date
    const dateStats = {};
    messages.forEach(msg => {
      if (!msg.isSystem && msg.date) {
        dateStats[msg.date] = (dateStats[msg.date] || 0) + 1;
      }
    });

    // Most active day
    const mostActiveDay = Object.entries(dateStats).sort((a, b) => b[1] - a[1])[0];

    // Average message length
    const totalLength = messages
      .filter(m => !m.isSystem)
      .reduce((sum, msg) => sum + (msg.content ? msg.content.length : 0), 0);
    const avgLength = Math.round(totalLength / totalMessages);

    // Most used emojis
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

    const topEmojis = Object.entries(emojiStats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    return {
      totalMessages,
      systemMessages,
      sentByMe,
      received,
      senderStats,
      mostActiveDay,
      avgLength,
      topEmojis,
      totalDays: Object.keys(dateStats).length
    };
  }, [messages]);

  if (!stats) return null;

  return (
    <div className="stats-dashboard">
      <h2>Chat Statistics</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Messages</h3>
          <p>{stats.totalMessages.toLocaleString()}</p>
        </div>
        
        <div className="stat-card">
          <h3>Sent by You</h3>
          <p>{stats.sentByMe.toLocaleString()}</p>
        </div>
        
        <div className="stat-card">
          <h3>Received</h3>
          <p>{stats.received.toLocaleString()}</p>
        </div>
        
        <div className="stat-card">
          <h3>Total Days</h3>
          <p>{stats.totalDays}</p>
        </div>
      </div>

      <div className="stats-section">
        <h3>Messages per Sender</h3>
        {Object.entries(stats.senderStats).map(([sender, count]) => (
          <div key={sender} className="sender-stat">
            <span>{sender}</span>
            <div className="stat-bar">
              <div 
                className="stat-bar-fill" 
                style={{ 
                  width: `${(count / stats.totalMessages) * 100}%`,
                  background: getColorForSender(sender)
                }}
              />
            </div>
            <span>{count}</span>
          </div>
        ))}
      </div>

      <div className="stats-section">
        <h3>Most Active Day</h3>
        {stats.mostActiveDay && (
          <p>
            {stats.mostActiveDay[0]} - {stats.mostActiveDay[1]} messages
          </p>
        )}
      </div>

      <div className="stats-section">
        <h3>Average Message Length</h3>
        <p>{stats.avgLength} characters</p>
      </div>

      {stats.topEmojis.length > 0 && (
        <div className="stats-section">
          <h3>Most Used Emojis</h3>
          <div className="emoji-stats">
            {stats.topEmojis.map(([emoji, count]) => (
              <div key={emoji} className="emoji-stat">
                <span className="emoji">{emoji}</span>
                <span className="count">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function getColorForSender(sender) {
  const colors = ['#25d366', '#34b7f1', '#ff9800', '#e91e63', '#9c27b0'];
  let hash = 0;
  for (let i = 0; i < sender.length; i++) {
    hash = sender.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}