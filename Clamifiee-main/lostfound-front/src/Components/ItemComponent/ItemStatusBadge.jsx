import React from 'react';
import './ItemStatusBadge.css';

const STATUS_CONFIG = {
  REPORTED:           { label: 'Reported',          color: '#9090b0', bg: 'rgba(144,144,176,.1)', border: 'rgba(144,144,176,.2)', icon: '📋' },
  POTENTIAL_MATCH:    { label: 'Match Found',        color: '#f5a623', bg: 'rgba(245,166,35,.1)',  border: 'rgba(245,166,35,.25)', icon: '🔍' },
  UNDER_VERIFICATION: { label: 'Under Verification', color: '#4da6ff', bg: 'rgba(77,166,255,.1)',  border: 'rgba(77,166,255,.25)', icon: '⏳' },
  APPROVED:           { label: 'Approved',           color: '#10d98a', bg: 'rgba(16,217,138,.1)',  border: 'rgba(16,217,138,.25)', icon: '✅' },
  RETURNED:           { label: 'Returned',           color: '#a78bfa', bg: 'rgba(167,139,250,.1)', border: 'rgba(167,139,250,.25)',icon: '🎉' },
  CLOSED:             { label: 'Closed',             color: '#55556a', bg: 'rgba(85,85,106,.1)',   border: 'rgba(85,85,106,.2)',   icon: '🔒' },
};

export default function ItemStatusBadge({ status, size = 'md' }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.REPORTED;
  return (
    <span
      className={`status-badge status-badge--${size}`}
      style={{ color: cfg.color, backgroundColor: cfg.bg, borderColor: cfg.border }}
    >
      <span className="status-badge__icon">{cfg.icon}</span>
      {cfg.label}
    </span>
  );
}
