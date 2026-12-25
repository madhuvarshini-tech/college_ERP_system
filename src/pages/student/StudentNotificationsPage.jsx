import React, { useState, useMemo } from 'react';
import { Bell, Check, Checks } from '@phosphor-icons/react';
import { useNotifications } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { formatDate } from '../../utils/formatters';

const CATEGORIES = ['All', 'Attendance', 'Leave', 'Exams', 'Timetable', 'Events'];

export default function StudentNotificationsPage() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { toast } = useToast();
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    if (category === 'All') return notifications;
    return notifications.filter((n) => n.category === category);
  }, [notifications, category]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Notification Centre"
        subtitle={`${unreadCount} unread notification(s) across attendance, leave applications, exams, and timetable updates.`}
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={Checks}
            disabled={unreadCount === 0}
            onClick={() => {
              markAllAsRead();
              toast.success('All caught up', 'All notifications marked as read.');
            }}
          >
            Mark All as Read
          </Button>
        }
      />

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {CATEGORIES.map((cat) => (
          <Button
            key={cat}
            variant={category === cat ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setCategory(cat)}
          >
            {cat}
          </Button>
        ))}
      </div>

      <Card title={`${category} Notifications`} compact>
        {filtered.length === 0 ? (
          <p className="text-muted" style={{ padding: '14px 0' }}>
            No notifications in this category.
          </p>
        ) : (
          <div className="activity-list" style={{ margin: '-14px -20px' }}>
            {filtered.map((n) => (
              <div
                key={n.id}
                className="activity-item"
                style={{
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: n.read ? 'transparent' : 'var(--royal-50)',
                }}
              >
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', minWidth: 0 }}>
                  <span className="activity-icon info">
                    <Bell size={16} weight={n.read ? 'regular' : 'fill'} />
                  </span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="activity-title">{n.title}</span>
                      <Badge variant="neutral">{n.category}</Badge>
                      {!n.read && <Badge variant="info">Unread</Badge>}
                    </div>
                    <div className="activity-meta" style={{ marginTop: 3 }}>{n.message}</div>
                    <div className="mono text-muted" style={{ fontSize: 11, marginTop: 3 }}>
                      {formatDate(n.date)}
                    </div>
                  </div>
                </div>

                {!n.read && (
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={Check}
                    onClick={() => markAsRead(n.id)}
                  >
                    Mark Read
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
