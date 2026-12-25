import React from 'react';
import { FolderOpen } from '@phosphor-icons/react';

export default function EmptyState({
  icon: Icon = FolderOpen,
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria, or add a new record.',
  action,
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={24} weight="regular" />
      </div>
      <div className="empty-title">{title}</div>
      <p className="empty-desc">{description}</p>
      {action}
    </div>
  );
}
