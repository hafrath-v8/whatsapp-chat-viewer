import React, { useEffect } from 'react';

export default function KeyboardShortcuts({ onShortcut }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl/Cmd + K: Search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        onShortcut('search');
      }
      // Ctrl/Cmd + F: Filter
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        onShortcut('filter');
      }
      // Ctrl/Cmd + S: Stats
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        onShortcut('stats');
      }
      // Ctrl/Cmd + D: Dark mode
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        onShortcut('darkmode');
      }
      // Ctrl/Cmd + E: Export
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        onShortcut('export');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onShortcut]);

  return null;
}