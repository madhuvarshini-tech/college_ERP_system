import React, { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import WeeklyTimetableGrid from '../../components/dashboard/WeeklyTimetableGrid';

export default function FacultyTimetablePage() {
  const { user } = useAuth();
  const { db } = useData();

  const mySlots = useMemo(() => {
    const offeringIds = new Set(
      db.COURSE_OFFERINGS.filter((o) => o.faculty_id === user?.linked_id).map((o) => o.offering_id)
    );
    return db.TIMETABLE_SLOTS.filter((s) => offeringIds.has(s.offering_id));
  }, [db, user]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="My Weekly Timetable"
        subtitle="Assigned teaching periods, rooms, and sections across the week."
      />
      <Card title="Teaching Schedule" subtitle="Blue: Theory · Green: Lab · Amber: Elective">
        <WeeklyTimetableGrid slots={mySlots} showFaculty={false} showSection />
      </Card>
    </div>
  );
}
