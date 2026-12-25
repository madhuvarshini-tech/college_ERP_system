import React, { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import { ATTENDANCE_STATUSES } from '../../data/schemaMeta';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function StudentAttendanceHistoryPage() {
  const { user } = useAuth();
  const { db, getSession, getOffering, getCourse } = useData();
  const [statusFilter, setStatusFilter] = useState('');

  const history = useMemo(() => {
    return db.ATTENDANCE_RECORDS.filter((r) => r.student_id === user?.linked_id)
      .map((r) => {
        const sess = getSession(r.session_id);
        const off = sess ? getOffering(sess.offering_id) : null;
        const course = off ? getCourse(off.course_id) : null;
        return {
          ...r,
          session_date: sess?.session_date || '',
          course_code: course?.code || '—',
          course_name: course?.name || '—',
        };
      })
      .filter((r) => !statusFilter || r.status === statusFilter);
  }, [db.ATTENDANCE_RECORDS, user, statusFilter, getSession, getOffering, getCourse]);

  const columns = [
    { key: 'record_id', header: 'Record ID', sortable: true, render: (r) => <span className="mono">#{r.record_id}</span> },
    { key: 'session_date', header: 'Session Date', sortable: true, render: (r) => <span className="tabular">{formatDate(r.session_date)}</span> },
    {
      key: 'course_name',
      header: 'Course',
      sortable: true,
      render: (r) => (
        <div>
          <div className="fw-600">{r.course_name}</div>
          <div className="mono text-muted" style={{ fontSize: 11.5 }}>{r.course_code}</div>
        </div>
      ),
    },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <Badge status={r.status} dot /> },
    { key: 'method', header: 'Method', sortable: true, render: (r) => <Badge status={r.method} /> },
    { key: 'marked_at', header: 'Marked At', sortable: true, render: (r) => <span className="tabular text-muted">{formatDateTime(r.marked_at)}</span> },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Attendance History"
        subtitle="Chronological log of all your class attendance records from ATTENDANCE_RECORDS."
        actions={<Badge variant="info">Read-Only Access</Badge>}
      />
      <DataTable
        data={history}
        columns={columns}
        rowKey="record_id"
        searchKeys={['course_code', 'course_name', 'status', 'method']}
        searchPlaceholder="Search course or status..."
        defaultSortKey="session_date"
        defaultSortDir="desc"
        filters={[
          { key: 'status', label: 'All Statuses', value: statusFilter, onChange: setStatusFilter, options: ATTENDANCE_STATUSES },
        ]}
      />
    </div>
  );
}
