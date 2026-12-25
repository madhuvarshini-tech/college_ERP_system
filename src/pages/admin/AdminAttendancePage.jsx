import React, { useState, useMemo } from 'react';
import { PencilSimple } from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { useModal } from '../../hooks/useModal';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FormField from '../../components/forms/FormField';
import AttendanceChart from '../../components/dashboard/AttendanceChart';
import { ATTENDANCE_STATUSES } from '../../data/schemaMeta';
import { formatDate, formatDateTime } from '../../utils/formatters';
import { calcPercentage, getSessionDateTrend } from '../../utils/attendance';

export default function AdminAttendancePage() {
  const { user } = useAuth();
  const { db, getSession, getOffering, getCourse, getStudent, updateAttendanceStatus } = useData();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [newStatus, setNewStatus] = useState('PRESENT');
  const editModal = useModal();

  const rows = useMemo(() => {
    return db.ATTENDANCE_RECORDS.map((r) => {
      const sess = getSession(r.session_id);
      const off = sess ? getOffering(sess.offering_id) : null;
      const course = off ? getCourse(off.course_id) : null;
      const stu = getStudent(r.student_id);
      return {
        ...r,
        student_name: stu?.name || '—',
        roll_no: stu?.roll_no || '—',
        course_id: course?.course_id || '',
        course_label: course ? `${course.code} — ${course.name}` : '—',
        session_date: sess?.session_date || '',
      };
    }).filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false;
      if (courseFilter && String(r.course_id) !== courseFilter) return false;
      return true;
    });
  }, [db, statusFilter, courseFilter, getSession, getOffering, getCourse, getStudent]);

  const dateTrend = useMemo(() => getSessionDateTrend(db), [db]);

  const counts = useMemo(() => {
    const recs = db.ATTENDANCE_RECORDS;
    return {
      total: recs.length,
      present: recs.filter((r) => r.status === 'PRESENT').length,
      absent: recs.filter((r) => r.status === 'ABSENT').length,
      rate: calcPercentage(recs),
    };
  }, [db.ATTENDANCE_RECORDS]);

  const handleUpdate = (e) => {
    e.preventDefault();
    updateAttendanceStatus(editModal.data.record_id, newStatus, {
      changedBy: user?.display_name || 'Administrator',
      reason: 'Administrator status adjustment',
    });
    toast.success(
      'Attendance updated & audited',
      `Record #${editModal.data.record_id} changed from ${editModal.data.status} to ${newStatus}.`
    );
    editModal.close();
  };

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
    { key: 'session_date', header: 'Session Date', sortable: true, render: (r) => <span className="tabular">{formatDate(r.session_date)}</span> },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <Badge status={r.status} dot /> },
    { key: 'method', header: 'Method', sortable: true, render: (r) => <Badge status={r.method} /> },
    { key: 'marked_at', header: 'Marked At', sortable: true, render: (r) => <span className="tabular text-muted" style={{ fontSize: 12 }}>{formatDateTime(r.marked_at)}</span> },
    {
      key: 'actions',
      header: 'Modify',
      render: (r) => (
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          icon={PencilSimple}
          aria-label="Modify attendance record"
          onClick={() => {
            setNewStatus(r.status);
            editModal.open(r);
          }}
        />
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Attendance Management"
        subtitle="Monitor all ATTENDANCE_RECORDS. Modifying a status automatically writes an ATTENDANCE_AUDIT_LOG entry."
      />

      <div className="stats-grid">
        <StatCard label="Overall Attendance Rate" value={`${counts.rate}%`} meta="Includes Late & Excused" tone="royal" />
        <StatCard label="Total Records" value={counts.total} meta="Across completed sessions" tone="navy" />
        <StatCard label="Present Records" value={counts.present} meta="On-time attendance" tone="success" />
        <StatCard label="Absent Records" value={counts.absent} meta="Requires follow-up" tone="danger" />
      </div>

      <Card title="Daily Session Attendance Trend" subtitle="Percentage attended across recent completed class sessions.">
        <AttendanceChart data={dateTrend} xKey="label" dataKey="percentage" threshold={75} height={220} />
      </Card>

      <DataTable
        data={rows}
        columns={columns}
        rowKey="record_id"
        searchKeys={['student_name', 'roll_no', 'course_label']}
        searchPlaceholder="Search student, roll no, or course..."
        defaultSortKey="session_date"
        defaultSortDir="desc"
        pageSize={10}
        filters={[
          { key: 'status', label: 'All Statuses', value: statusFilter, onChange: setStatusFilter, options: ATTENDANCE_STATUSES },
          {
            key: 'course',
            label: 'All Courses',
            value: courseFilter,
            onChange: setCourseFilter,
            options: db.COURSES.map((c) => ({ value: String(c.course_id), label: `${c.code} — ${c.name}` })),
          },
        ]}
      />

      <Modal
        isOpen={editModal.isOpen && Boolean(editModal.data)}
        onClose={editModal.close}
        title="Modify Attendance Record"
        subtitle="This change will be recorded automatically in ATTENDANCE_AUDIT_LOG."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="mod-att-form">Save &amp; Log Audit</Button>
          </>
        }
      >
        {editModal.data && (
          <form id="mod-att-form" onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">Student</span>
                <span className="detail-value">{editModal.data.student_name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Current Status</span>
                <span><Badge status={editModal.data.status} dot /></span>
              </div>
            </div>
            <FormField
              label="Updated Status"
              name="new_status"
              type="select"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              options={ATTENDANCE_STATUSES}
            />
          </form>
        )}
      </Modal>
    </div>
  );
}
