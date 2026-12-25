import React, { useState, useMemo } from 'react';
import { Check, X } from '@phosphor-icons/react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { LEAVE_STATUSES, LEAVE_TYPES } from '../../data/schemaMeta';
import { formatDate, daysBetweenInclusive } from '../../utils/formatters';

export default function AdminLeavePage() {
  const { db, getStudent, getFaculty, getLeaveNote, reviewLeaveRequest } = useData();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const rows = useMemo(
    () =>
      db.LEAVE_REQUESTS.map((req) => {
        const stu = getStudent(req.student_id);
        const approver = req.approved_by ? getFaculty(req.approved_by) : null;
        return {
          ...req,
          student_name: stu?.name || '—',
          roll_no: stu?.roll_no || '—',
          approver_name: approver?.name || '—',
          days: daysBetweenInclusive(req.from_date, req.to_date),
          note: getLeaveNote(req.request_id),
        };
      }).filter((r) => {
        if (statusFilter && r.status !== statusFilter) return false;
        if (typeFilter && r.type !== typeFilter) return false;
        return true;
      }),
    [db.LEAVE_REQUESTS, statusFilter, typeFilter, getStudent, getFaculty, getLeaveNote]
  );

  const handleDecision = (req, status) => {
    reviewLeaveRequest(req.request_id, status, null);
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
    { key: 'type', header: 'Leave Type', sortable: true, render: (r) => <Badge variant="neutral">{r.type}</Badge> },
    {
      key: 'from_date',
      header: 'Duration',
      sortable: true,
      render: (r) => (
        <div>
          <div className="tabular">{formatDate(r.from_date)} – {formatDate(r.to_date)}</div>
          <div className="text-muted" style={{ fontSize: 11.5 }}>{r.days} day(s)</div>
        </div>
      ),
    },
    {
      key: 'note',
      header: 'Reason Note',
      render: (r) => (
        <span className="text-secondary" style={{ fontSize: 12.5 }}>
          {r.note || '—'}
        </span>
      ),
    },
    { key: 'approver_name', header: 'Approved By', sortable: true },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <Badge status={r.status} dot /> },
    {
      key: 'actions',
      header: 'Decision',
      render: (r) =>
        r.status === 'PENDING' ? (
          <div className="row-actions">
            <Button variant="success" size="sm" icon={Check} onClick={() => handleDecision(r, 'APPROVED')}>
              Approve
            </Button>
            <Button variant="danger-outline" size="sm" icon={X} onClick={() => handleDecision(r, 'REJECTED')}>
              Reject
            </Button>
          </div>
        ) : (
          <span className="text-muted" style={{ fontSize: 12 }}>Reviewed</span>
        ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Leave Management"
        subtitle="Review, approve, or reject student LEAVE_REQUESTS across all programs."
      />
      <DataTable
        data={rows}
        columns={columns}
        rowKey="request_id"
        searchKeys={['student_name', 'roll_no', 'type']}
        searchPlaceholder="Search by student or roll no..."
        defaultSortKey="request_id"
        defaultSortDir="desc"
        filters={[
          { key: 'status', label: 'All Statuses', value: statusFilter, onChange: setStatusFilter, options: LEAVE_STATUSES },
          { key: 'type', label: 'All Types', value: typeFilter, onChange: setTypeFilter, options: LEAVE_TYPES },
        ]}
      />
    </div>
  );
}
