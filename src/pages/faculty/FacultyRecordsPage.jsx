import React, { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import { ATTENDANCE_STATUSES } from '../../data/schemaMeta';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function FacultyRecordsPage() {
  const { user } = useAuth();
  const { db, getSession, getOffering, getCourse, getStudent, getSection } = useData();
  const [statusFilter, setStatusFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');

  const myOfferings = useMemo(
    () => db.COURSE_OFFERINGS.filter((o) => o.faculty_id === user?.linked_id),
    [db.COURSE_OFFERINGS, user]
  );
  const myOfferingIds = useMemo(() => new Set(myOfferings.map((o) => o.offering_id)), [myOfferings]);

  const rows = useMemo(() => {
    return db.ATTENDANCE_RECORDS.map((r) => {
      const sess = getSession(r.session_id);
      const off = sess ? getOffering(sess.offering_id) : null;
      if (!off || !myOfferingIds.has(off.offering_id)) return null;
      const course = getCourse(off.course_id);
      const sec = getSection(off.section_id);
      const stu = getStudent(r.student_id);
      return {
        ...r,
        student_name: stu?.name || '—',
        roll_no: stu?.roll_no || '—',
        course_id: course?.course_id || '',
        course_label: course ? `${course.code} — ${course.name}` : '—',
        section_label: sec ? `Sec ${sec.name}` : '—',
        session_date: sess?.session_date || '',
      };
    })
      .filter(Boolean)
      .filter((r) => {
        if (statusFilter && r.status !== statusFilter) return false;
        if (courseFilter && String(r.course_id) !== courseFilter) return false;
        return true;
      });
  }, [db.ATTENDANCE_RECORDS, myOfferingIds, statusFilter, courseFilter, getSession, getOffering, getCourse, getSection, getStudent]);

  const myCourses = useMemo(() => {
    const ids = new Set(myOfferings.map((o) => o.course_id));
    return db.COURSES.filter((c) => ids.has(c.course_id));
  }, [db.COURSES, myOfferings]);

  const columns = [
    { key: 'record_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.record_id}</span> },
    {
      key: 'student_name',
      header: 'Student',
      sortable: true,
      render: (r) => (
        <div>
          <div className="fw-600">{r.student_name}</div>
          <div className="mono text-muted" style={{ fontSize: 11.5 }}>{r.roll_no}</div>
        </div>
      ),
    },
    { key: 'course_label', header: 'Course', sortable: true },
    { key: 'section_label', header: 'Section', sortable: true },
    { key: 'session_date', header: 'Date', sortable: true, render: (r) => <span className="tabular">{formatDate(r.session_date)}</span> },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <Badge status={r.status} dot /> },
    { key: 'method', header: 'Method', sortable: true, render: (r) => <Badge status={r.method} /> },
    { key: 'marked_at', header: 'Marked At', sortable: true, render: (r) => <span className="tabular text-muted">{formatDateTime(r.marked_at)}</span> },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Attendance Records"
        subtitle="Previously marked attendance records for your assigned courses and sections."
      />
      <DataTable
        data={rows}
        columns={columns}
        rowKey="record_id"
        searchKeys={['student_name', 'roll_no', 'course_label']}
        searchPlaceholder="Search student or course..."
        defaultSortKey="session_date"
        defaultSortDir="desc"
        filters={[
          { key: 'status', label: 'All Statuses', value: statusFilter, onChange: setStatusFilter, options: ATTENDANCE_STATUSES },
          {
            key: 'course',
            label: 'All Courses',
            value: courseFilter,
            onChange: setCourseFilter,
            options: myCourses.map((c) => ({ value: String(c.course_id), label: `${c.code} — ${c.name}` })),
          },
        ]}
      />
    </div>
  );
}
