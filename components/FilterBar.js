import React, { useState } from 'react';

export default function FilterBar({ onFilter, senders, onClose }) {
  const [filterType, setFilterType] = useState('all');
  const [selectedSender, setSelectedSender] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [activeFilters, setActiveFilters] = useState(0);

  const handleFilterChange = (newFilterType, newSender, newDateRange) => {
    const filterOptions = {
      type: newFilterType || filterType,
      sender: newSender !== undefined ? newSender : selectedSender,
      dateRange: newDateRange || dateRange
    };
    
    // Count active filters
    let count = 0;
    if (filterOptions.type !== 'all') count++;
    if (filterOptions.sender) count++;
    if (filterOptions.dateRange.start) count++;
    if (filterOptions.dateRange.end) count++;
    setActiveFilters(count);
    
    onFilter(filterOptions);
  };

  const handleReset = () => {
    setFilterType('all');
    setSelectedSender('');
    setDateRange({ start: '', end: '' });
    setActiveFilters(0);
    
    onFilter({
      type: 'all',
      sender: '',
      dateRange: { start: '', end: '' }
    });
  };

  return (
    <div className="filter-bar">
      <div className="filter-header">
        <div className="filter-title">
          <span className="filter-icon">⚡</span>
          <div>
            <strong>Filter Messages</strong>
            <small>{activeFilters > 0 ? `${activeFilters} filter(s) active` : 'No filters applied'}</small>
          </div>
        </div>
        <div className="filter-header-actions">
          {activeFilters > 0 && (
            <button className="reset-filter-btn" onClick={handleReset}>
              Reset
            </button>
          )}
          <button className="close-filter-btn" onClick={onClose}>
            ✕
          </button>
        </div>
      </div>

      <div className="filter-options">
        <div className="filter-group">
          <label className="filter-label">Message Type</label>
          <select 
            className="filter-select"
            value={filterType} 
            onChange={(e) => {
              const newType = e.target.value;
              setFilterType(newType);
              handleFilterChange(newType);
            }}
          >
            <option value="all">📋 All Messages</option>
            <option value="sent">📤 Sent Only</option>
            <option value="received">📥 Received Only</option>
            <option value="system">🔔 System Messages</option>
          </select>
        </div>

        {(filterType === 'sent' || filterType === 'received' || filterType === 'all') && (
          <div className="filter-group">
            <label className="filter-label">Sender</label>
            <select 
              className="filter-select"
              value={selectedSender} 
              onChange={(e) => {
                const newSender = e.target.value;
                setSelectedSender(newSender);
                handleFilterChange(undefined, newSender);
              }}
            >
              <option value="">👥 All Senders</option>
              {senders.map(sender => (
                <option key={sender} value={sender}>
                  {sender === 'You' ? '👤 You' : `👤 ${sender}`}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="filter-group">
          <label className="filter-label">Date Range</label>
          <div className="date-range-inputs">
            <div className="date-input-group">
              <span className="date-label">From</span>
              <input 
                className="filter-date"
                type="date" 
                value={dateRange.start}
                onChange={(e) => {
                  const newDateRange = { ...dateRange, start: e.target.value };
                  setDateRange(newDateRange);
                  handleFilterChange(undefined, undefined, newDateRange);
                }}
              />
            </div>
            <div className="date-input-group">
              <span className="date-label">To</span>
              <input 
                className="filter-date"
                type="date" 
                value={dateRange.end}
                onChange={(e) => {
                  const newDateRange = { ...dateRange, end: e.target.value };
                  setDateRange(newDateRange);
                  handleFilterChange(undefined, undefined, newDateRange);
                }}
              />
            </div>
          </div>
        </div>

        {activeFilters > 0 && (
          <div className="active-filter-summary">
            <strong>Active Filters:</strong>
            <div className="filter-tags">
              {filterType !== 'all' && (
                <span className="filter-tag">
                  {filterType === 'sent' ? '📤 Sent' : filterType === 'received' ? '📥 Received' : '🔔 System'}
                </span>
              )}
              {selectedSender && (
                <span className="filter-tag">
                  👤 {selectedSender}
                </span>
              )}
              {dateRange.start && (
                <span className="filter-tag">
                  📅 From: {dateRange.start}
                </span>
              )}
              {dateRange.end && (
                <span className="filter-tag">
                  📅 To: {dateRange.end}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}