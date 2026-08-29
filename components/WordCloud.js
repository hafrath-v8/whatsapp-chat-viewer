import React, { useMemo } from 'react';

export default function WordCloud({ messages }) {
  const wordCloud = useMemo(() => {
    const words = {};
    const stopWords = new Set(['the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was', 'one', 'our', 'out', 'has', 'his', 'they', 'she', 'will', 'would', 'there', 'their', 'what', 'about', 'which', 'when', 'make', 'like', 'time', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us']);
    
    messages.forEach(msg => {
      if (!msg.isSystem && msg.content) {
        msg.content.toLowerCase().split(/\s+/).forEach(word => {
          word = word.replace(/[^\w\u0600-\u06FF]/g, '');
          if (word.length > 3 && !stopWords.has(word)) {
            words[word] = (words[word] || 0) + 1;
          }
        });
      }
    });
    
    return Object.entries(words)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 50)
      .map(([word, count]) => ({
        word,
        count,
        size: 14 + (count / Math.max(...Object.values(words)) * 40)
      }));
  }, [messages]);

  return (
    <div className="word-cloud">
      {wordCloud.map(({ word, count, size }) => (
        <span
          key={word}
          className="word-cloud-item"
          style={{
            fontSize: `${size}px`,
            color: getRandomColor(),
            opacity: 0.6 + (count / Math.max(...wordCloud.map(w => w.count)) * 0.4)
          }}
          title={`${word}: ${count} times`}
        >
          {word}
        </span>
      ))}
    </div>
  );
}

function getRandomColor() {
  const colors = ['#25d366', '#34b7f1', '#ff9800', '#e91e63', '#9c27b0', '#f44336', '#00bcd4', '#ff5722', '#4caf50', '#795548'];
  return colors[Math.floor(Math.random() * colors.length)];
}