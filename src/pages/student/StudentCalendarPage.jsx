import React, { useState, useMemo } from 'react';
import { CalendarBlank, CaretLeft, CaretRight } from '@phosphor-icons/react';
import { CALENDAR_EVENTS } from '../../data/studentPortalData';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { formatDate } from '../../utils/formatters';

const CATEGORY_TONES = {
  Holiday: 'danger',
  Examination: 'navy',
  'Internal Assessment': 'warning',
  'Academic Event': 'info',
  'College Function': 'success',
  Assignment: 'neutral',
};

const MONTHS = [
  { year: 2026, month: 11, label: 'December 2026' },
  { year: 2027, month: 0, label: 'January 2027' },
];

export default function StudentCalendarPage() {
  const [monthIdx, setMonthIdx] = useState(0);
  const [selectedDate, setSelectedDate] = useState('2026-12-28');

  const active = MONTHS[monthIdx];

  const days = useMemo(() => {
    const firstDay = new Date(active.year, active.month, 1).getDay();
    const totalDays = new Date(active.year, active.month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= totalDays; d += 1) {
      const mm = String(active.month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const iso = `${active.year}-${mm}-${dd}`;
      const evs = CALENDAR_EVENTS.filter((e) => e.date === iso);
      cells.push({ day: d, iso, events: evs });
    }
    return cells;
  }, [active]);

  const selectedEvents = CALENDAR_EVENTS.filter((e) => e.date === selectedDate);
  const monthEvents = CALENDAR_EVENTS.filter((e) =>
    e.date.startsWith(`${active.year}-${String(active.month + 1).padStart(2, '0')}`)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Academic Calendar"
        subtitle="Holidays, examinations, internal assessments, assignment deadlines, and college events."
      />

      <div className="dashboard-grid-2">
        <Card
          title={active.label}
          subtitle="Select any highlighted date to inspect event details."
          actions={
            <div style={{ display: 'flex', gap: 6 }}>
              <Button
                variant="secondary"
                size="sm"
                icon={CaretLeft}
                disabled={monthIdx === 0}
                onClick={() => setMonthIdx(0)}
              >
                Dec
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={CaretRight}
                disabled={monthIdx === MONTHS.length - 1}
                onClick={() => setMonthIdx(1)}
              >
                Jan
              </Button>
            </div>
          }
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6, marginBottom: 8 }}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} style={{ textAlign: 'center', fontSize: 11.5, fontWeight: 600, color: 'var(--text-muted)' }}>
                {d}
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6 }}>
            {days.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} />;
              const isSelected = cell.iso === selectedDate;
              const hasEvents = cell.events.length > 0;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso)}
                  style={{
                    minHeight: 54,
                    padding: '6px 4px',
                    borderRadius: 6,
                    border: isSelected
                      ? '2px solid var(--royal-600)'
                      : hasEvents
                      ? '1px solid var(--navy-700)'
                      : '1px solid var(--border-subtle)',
                    backgroundColor: isSelected
                      ? 'var(--royal-50)'
                      : hasEvents
                      ? '#f8fafc'
                      : '#ffffff',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 4,
                  }}
                >
                  <span className="tabular fw-600" style={{ fontSize: 13 }}>
                    {cell.day}
                  </span>
                  {hasEvents && (
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: 999,
                        backgroundColor:
                          cell.events[0].category === 'Holiday'
                            ? 'var(--danger-600)'
                            : cell.events[0].category.includes('Internal') || cell.events[0].category === 'Examination'
                            ? 'var(--warning-600)'
                            : 'var(--royal-600)',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card
            title={`Selected Date: ${formatDate(selectedDate)}`}
            actions={<CalendarBlank size={18} className="text-muted" />}
          >
            {selectedEvents.length === 0 ? (
              <p className="text-muted">No scheduled holidays or special academic events on this date.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {selectedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      padding: 12,
                      borderRadius: 6,
                      border: '1px solid var(--border-default)',
                      backgroundColor: 'var(--bg-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                      <span className="fw-600">{ev.title}</span>
                      <Badge variant={CATEGORY_TONES[ev.category] || 'neutral'}>{ev.category}</Badge>
                    </div>
                    <p className="text-secondary" style={{ fontSize: 13 }}>{ev.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title={`${active.label} Events`} compact>
            <div className="activity-list" style={{ margin: '-14px -20px' }}>
              {monthEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  className="activity-item"
                  onClick={() => setSelectedDate(ev.date)}
                  style={{ width: '100%', textAlign: 'left', border: 'none', background: 'transparent' }}
                >
                  <div style={{ minWidth: 82 }} className="mono text-muted">
                    {formatDate(ev.date)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="activity-title">{ev.title}</div>
                    <div className="activity-meta">{ev.category}</div>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
