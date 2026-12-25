import React from 'react';

export default function StatCard({ label, value, meta, icon: Icon, tone = 'royal' }) {
  const toneClass = tone === 'royal' ? '' : tone;
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <span className={`stat-icon ${toneClass}`} aria-hidden="true">
            <Icon size={18} weight="regular" />
          </span>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {meta && <div className="stat-meta">{meta}</div>}
    </div>
  );
}
