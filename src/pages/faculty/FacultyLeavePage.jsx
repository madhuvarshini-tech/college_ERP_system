import React, { useMemo, useState } from 'react';
import { Check, X } from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { usePermissions } from '../../context/PermissionContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { LEAVE_STATUSES } from '../../data/schemaMeta';
import { formatDate, daysBetweenInclusive } from '../../utils/formatters';

export default function FacultyLeavePage() {
  const { user, role } = useAuth();
  const { db, getStudent, getLeaveNote, reviewLeaveRequest } = useData();
  const { hasPermission } = usePermissions();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState('');
  const canApproveLeave = hasPermission(role, 'leaveManagement', 'approve');

  const mySectionIds = useMemo(
    () =>
      new Set(
        db.COURSE_OFFERINGS.filter((o) => o.faculty_id === user?.linked_id).map((o) => o.section_id)
      ),
    [db.COURSE_OFFERINGS, user]
  );

  const rows = useMemo(
    () =>
      db.LEAVE_REQUESTS.map((req) => {
        const stu = getStudent(req.student_id);
        return {
          ...req,
          student_name: stu?.name || '—',
          roll_no: stu?.roll_no || '—',
          section_id: stu?.section_id,
          days: daysBetweenInclusive(req.from_date, req.to_date),
          note: getLeaveNote(req.request_id),
        };
      }).filter((r) => mySectionIds.has(r.section_id) && (!statusFilter || r.status === statusFilter)),
    [db.LEAVE_REQUESTS, mySectionIds, statusFilter, getStudent, getLeaveNote]
  );

  const handleAction = (req, status) => {
    if (!canApproveLeave) {
      toast.error('Permission Denied', 'Administrator has disabled leave approval for Faculty.');
      return;
    }
    reviewLeaveRequest(req.request_id, status, user?.linked_id);
    toast.success(`Leave ${status.toLowerCase()}`, `${req.student_name} (${req.type})`);
  };

  const columns = [
    { key: 'request_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.request_id}</span> },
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
    { key: 'type', header: 'Type', sortable: true, render: (r) => <Badge variant="neutral">{r.type}</Badge> },
    {
      key: 'from_date',
      header: 'Dates',
      sortable: true,
      render: (r) => (
        <div>
          <div className="tabular">{formatDate(r.from_date)} – {formatDate(r.to_date)}</div>
          <div className="text-muted" style={{ fontSize: 11.5 }}>{r.days} day(s)</div>
        </div>
      ),
    },
    { key: 'note', header: 'Reason Note', render: (r) => <span className="text-secondary" style={{ fontSize: 12.5 }}>{r.note || '—'}</span> },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <Badge status={r.status} dot /> },
    {
      key: 'actions',
      header: 'Action',
      render: (r) =>
        r.status === 'PENDING' ? (
          <div className="row-actions">
            <Button variant="success" size="sm" icon={Check} disabled={!canApproveLeave} onClick={() => handleAction(r, 'APPROVED')}>
              Approve
            </Button>
            <Button variant="danger-outline" size="sm" icon={X} disabled={!canApproveLeave} onClick={() => handleAction(r, 'REJECTED')}>
              Reject
            </Button>
          </div>
        ) : (
          <span className="text-muted" style={{ fontSize: 12 }}>Completed</span>
        ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Student Leave Requests"
        subtitle="Review leave applications from students in your assigned sections. Decisions record your faculty_id in approved_by."
      />
      <DataTable
        data={rows}
        columns={columns}
        rowKey="request_id"
        searchKeys={['student_name', 'roll_no', 'type']}
        searchPlaceholder="Search student leave requests..."
        defaultSortKey="request_id"
        defaultSortDir="desc"
        filters={[
          { key: 'status', label: 'All Statuses', value: statusFilter, onChange: setStatusFilter, options: LEAVE_STATUSES },
        ]}
      />
    </div>
  );
}
