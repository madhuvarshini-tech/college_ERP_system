import React from 'react';
import { STATUS_BADGE_MAP } from '../../data/schemaMeta';

export default function Badge({ children, variant, status, dot = false, className = '' }) {
  const key = status ? String(status).toUpperCase() : '';
  const resolvedVariant = variant || STATUS_BADGE_MAP[key] || 'neutral';
  return (
    <span className={`badge badge-${resolvedVariant} ${className}`}>
      {dot && <span className="badge-dot" aria-hidden="true" />}
      {children ?? status}
    </span>
  );
}
