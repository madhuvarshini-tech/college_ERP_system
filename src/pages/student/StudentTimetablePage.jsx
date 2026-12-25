import React, { useMemo, useState } from 'react';
import { CalendarBlank, Clock } from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Tabs from '../../components/common/Tabs';
import Badge from '../../components/common/Badge';
import WeeklyTimetableGrid from '../../components/dashboard/WeeklyTimetableGrid';
import { DAY_LABELS, PERIOD_TIMES } from '../../data/schemaMeta';

export default function StudentTimetablePage() {
  const { user } = useAuth();
  const { db, getOffering, getCourse, getFaculty } = useData();
  const [viewTab, setViewTab] = useState('weekly');

  const dayIndex = new Date().getDay();
  const dayKeys = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const currentDayKey = dayKeys[dayIndex] === 'SUN' ? 'MON' : dayKeys[dayIndex];

  const mySlots = useMemo(() => {
    const offeringIds = new Set(
      db.ENROLLMENTS.filter((e) => e.student_id === user?.linked_id && e.status === 'ENROLLED').map(
        (e) => e.offering_id
      )
    );
    return db.TIMETABLE_SLOTS.filter((s) => offeringIds.has(s.offering_id));
  }, [db, user]);

  const todaySlots = useMemo(() => {
    return mySlots
      .filter((s) => s.day_of_week === currentDayKey)
      .sort((a, b) => a.period_no - b.period_no)
      .map((slot) => {
        const off = getOffering(slot.offering_id);
        const course = off ? getCourse(off.course_id) : null;
        const fac = off ? getFaculty(off.faculty_id) : null;
        return {
          ...slot,
          course_code: course?.code || '—',
          course_name: course?.name || '—',
          course_type: course?.type || 'THEORY',
          faculty_name: fac?.name || 'TBA',
          time: PERIOD_TIMES[slot.period_no] || '',
        };
      });
  }, [mySlots, currentDayKey, getOffering, getCourse, getFaculty]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Interactive Timetable"
        subtitle="Switch between your Monday–Saturday weekly timetable and today's class schedule."
      />

      <Tabs
        activeTab={viewTab}
        onChange={setViewTab}
        tabs={[
          { id: 'weekly', label: 'Weekly Timetable', icon: CalendarBlank, count: mySlots.length },
          { id: 'today', label: `Today (${DAY_LABELS[currentDayKey] || currentDayKey})`, icon: Clock, count: todaySlots.length },
        ]}
      />

      {viewTab === 'weekly' ? (
        <Card title="Weekly Class Schedule (Monday – Saturday)" subtitle="Blue: Theory · Green: Lab · Amber: Elective">
          <WeeklyTimetableGrid slots={mySlots} showFaculty showSection={false} />
        </Card>
      ) : (
        <Card
          title={`${DAY_LABELS[currentDayKey] || currentDayKey} Schedule`}
          subtitle="Next scheduled classes for today based on your enrolled TIMETABLE_SLOTS."
          compact
        >
          {todaySlots.length === 0 ? (
            <p className="text-muted">No classes scheduled for {DAY_LABELS[currentDayKey]}.</p>
          ) : (
            <div className="table-scroll" style={{ margin: '-14px -20px' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Time</th>
                    <th>Course</th>
                    <th>Faculty</th>
                    <th>Room</th>
                  </tr>
                </thead>
                <tbody>
                  {todaySlots.map((slot, idx) => (
                    <tr key={slot.slot_id}>
                      <td className="fw-600">
                        Period {slot.period_no}{' '}
                        {idx === 0 && <Badge variant="info">Next</Badge>}
                      </td>
                      <td className="tabular">{slot.time}</td>
                      <td>
                        <div className="fw-600">{slot.course_name}</div>
                        <div className="mono text-muted" style={{ fontSize: 11.5 }}>{slot.course_code}</div>
                      </td>
                      <td>{slot.faculty_name}</td>
                      <td><Badge variant="navy">{slot.room}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
