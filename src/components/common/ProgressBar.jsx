import React from 'react';

export default function ProgressBar({ value = 0, tone = 'royal', showLabel = true }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const fillClass = tone === 'royal' ? '' : tone;
  const textClass =
    tone === 'danger'
      ? 'text-danger'
      : tone === 'warning'
      ? 'text-warning'
      : tone === 'success'
      ? 'text-success'
      : 'text-royal';

  return (
    <div className="progress-wrap">
      <div className="progress-track" role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
        <div className={`progress-fill ${fillClass}`} style={{ width: `${clamped}%` }} />
      </div>
      {showLabel && <span className={`progress-label ${textClass}`}>{Math.round(clamped)}%</span>}
    </div>
  );
}
