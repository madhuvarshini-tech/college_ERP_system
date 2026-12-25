import React, { useMemo } from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import { formatDateTime, formatDate } from '../../utils/formatters';

export default function FacultyHistoryPage() {
  const { user } = useAuth();
  const { db, getRecord, getStudent, getSession, getOffering, getCourse, getAuditMeta } = useData();

  const myOfferingIds = useMemo(
    () =>
      new Set(
        db.COURSE_OFFERINGS.filter((o) => o.faculty_id === user?.linked_id).map((o) => o.offering_id)
      ),
    [db.COURSE_OFFERINGS, user]
  );

  const rows = useMemo(() => {
    return db.ATTENDANCE_AUDIT_LOG.map((log) => {
      const rec = getRecord(log.record_id);
      const sess = rec ? getSession(rec.session_id) : null;
      const off = sess ? getOffering(sess.offering_id) : null;
      const course = off ? getCourse(off.course_id) : null;
      const stu = rec ? getStudent(rec.student_id) : null;
      const meta = getAuditMeta(log.log_id);
      return {
        ...log,
        offering_id: off?.offering_id,
        student_id: rec?.student_id || meta?.student_id || '—',
        session_id: rec?.session_id || meta?.session_id || '—',
        student_name: stu?.name || '—',
        roll_no: stu?.roll_no || '—',
        course_label: course ? `${course.code} — ${course.name}` : '—',
        session_date: sess?.session_date || '',
        changed_by: meta?.changed_by || 'Faculty / Admin',
        reason: meta?.reason || 'Recorded correction',
      };
    }).filter((r) => myOfferingIds.has(r.offering_id));
  }, [db, myOfferingIds, getRecord, getSession, getOffering, getCourse, getStudent, getAuditMeta]);

  const columns = [
    { key: 'record_id', header: 'Record', sortable: true, render: (r) => <span className="mono">REC-{r.record_id}</span> },
    {
      key: 'student_name',
      header: 'Student',
      sortable: true,
      render: (r) => (
        <div>
          <div className="fw-600">{r.student_name}</div>
          <div className="mono text-muted" style={{ fontSize: 11.5 }}>ID #{r.student_id} · {r.roll_no}</div>
        </div>
      ),
    },
    { key: 'session_id', header: 'Session', sortable: true, render: (r) => <span className="mono">#{r.session_id}</span> },
    { key: 'course_label', header: 'Course', sortable: true },
    { key: 'session_date', header: 'Session Date', sortable: true, render: (r) => <span className="tabular">{formatDate(r.session_date)}</span> },
    {
      key: 'change',
      header: 'Status Change',
      render: (r) => (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Badge status={r.old_status} />
          <ArrowRight size={13} weight="bold" className="text-muted" />
          <Badge status={r.new_status} />
        </div>
      ),
    },
    { key: 'changed_by', header: 'Changed By', sortable: true },
    { key: 'reason', header: 'Reason', render: (r) => <span className="text-secondary" style={{ fontSize: 12.5 }}>{r.reason}</span> },
    { key: 'changed_at', header: 'Changed At', sortable: true, render: (r) => <span className="tabular text-muted">{formatDateTime(r.changed_at)}</span> },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Attendance Audit History"
        subtitle="Audit log of attendance modifications within your assigned course offerings."
      />
      <DataTable
        data={rows}
        columns={columns}
        rowKey="log_id"
        searchKeys={['student_name', 'roll_no', 'course_label', 'reason', 'changed_by']}
        searchPlaceholder="Search student, course, or reason..."
        defaultSortKey="changed_at"
        defaultSortDir="desc"
      />
    </div>
  );
}
