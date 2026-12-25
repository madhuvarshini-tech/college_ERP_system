import React, { useMemo, useState } from 'react';
import { Plus, CheckCircle, Clock, XCircle } from '@phosphor-icons/react';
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
import { LEAVE_TYPES } from '../../data/schemaMeta';
import { formatDate, daysBetweenInclusive, todayIso } from '../../utils/formatters';
import { isDateOrderValid, validateFields, isRequired } from '../../utils/validators';

export default function StudentLeavePage() {
  const { user } = useAuth();
  const { db, getFaculty, getLeaveNote, getLeaveComment, submitLeaveRequest } = useData();
  const { toast } = useToast();
  const applyModal = useModal();
  const timelineModal = useModal();

  const [form, setForm] = useState({
    type: 'MEDICAL',
    from_date: todayIso(),
    to_date: todayIso(),
    note: '',
  });
  const [errors, setErrors] = useState({});

  const myLeaves = useMemo(() => {
    return db.LEAVE_REQUESTS.filter((l) => l.student_id === user?.linked_id).map((l) => {
      const approver = l.approved_by ? getFaculty(l.approved_by) : null;
      return {
        ...l,
        approver_name: approver?.name || 'Pending assignment',
        days: daysBetweenInclusive(l.from_date, l.to_date),
        note: getLeaveNote(l.request_id),
        comment: getLeaveComment(l.request_id),
      };
    });
  }, [db.LEAVE_REQUESTS, user, getFaculty, getLeaveNote, getLeaveComment]);

  const counts = {
    total: myLeaves.length,
    pending: myLeaves.filter((l) => l.status === 'PENDING').length,
    approved: myLeaves.filter((l) => l.status === 'APPROVED').length,
    rejected: myLeaves.filter((l) => l.status === 'REJECTED').length,
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateFields({
      type: !isRequired(form.type) ? 'Select a leave type.' : '',
      from_date: !isRequired(form.from_date) ? 'Start date is required.' : '',
      to_date: !isDateOrderValid(form.from_date, form.to_date)
        ? 'End date must be on or after the start date.'
        : '',
      note: !isRequired(form.note) ? 'Provide a brief reason for your leave.' : '',
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    submitLeaveRequest({
      student_id: user.linked_id,
      type: form.type,
      from_date: form.from_date,
      to_date: form.to_date,
      note: form.note,
    });
    toast.success('Leave application submitted', `${form.type} leave request sent for review.`);
    setForm({ type: 'MEDICAL', from_date: todayIso(), to_date: todayIso(), note: '' });
    applyModal.close();
  };

  const columns = [
    { key: 'request_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.request_id}</span> },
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
    { key: 'note', header: 'Reason', render: (r) => <span className="text-secondary">{r.note || '—'}</span> },
    { key: 'approver_name', header: 'Reviewed By' },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <Badge status={r.status} dot /> },
    {
      key: 'timeline',
      header: 'Timeline',
      render: (r) => (
        <Button variant="secondary" size="sm" onClick={() => timelineModal.open(r)}>
          Track
        </Button>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Leave Applications"
        subtitle="Submit new leave applications and track approval status from faculty or administration."
        actions={
          <Button variant="primary" icon={Plus} onClick={() => { setErrors({}); applyModal.open(null); }}>
            Apply for Leave
          </Button>
        }
      />

      <div className="stats-grid">
        <StatCard label="Total Requests" value={counts.total} tone="navy" />
        <StatCard label="Pending" value={counts.pending} tone="warning" />
        <StatCard label="Approved" value={counts.approved} tone="success" />
        <StatCard label="Rejected" value={counts.rejected} tone="danger" />
      </div>

      <DataTable
        data={myLeaves}
        columns={columns}
        rowKey="request_id"
        searchKeys={['type', 'status', 'note']}
        searchPlaceholder="Search my leave requests..."
        defaultSortKey="request_id"
        defaultSortDir="desc"
      />

      <Modal
        isOpen={applyModal.isOpen}
        onClose={applyModal.close}
        title="Apply for Leave"
        subtitle="Submits a new record to LEAVE_REQUESTS with status PENDING."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={applyModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="leave-apply-form">Submit Application</Button>
          </>
        }
      >
        <form id="leave-apply-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField
            label="Leave Type"
            name="type"
            type="select"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            options={LEAVE_TYPES}
            required
            error={errors.type}
          />
          <FormField
            label="From Date"
            name="from_date"
            type="date"
            value={form.from_date}
            onChange={(e) => setForm({ ...form, from_date: e.target.value })}
            required
            error={errors.from_date}
          />
          <FormField
            label="To Date"
            name="to_date"
            type="date"
            value={form.to_date}
            onChange={(e) => setForm({ ...form, to_date: e.target.value })}
            required
            error={errors.to_date}
          />
          <FormField
            label="Reason"
            name="note"
            type="textarea"
            rows={3}
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="Briefly describe the reason for your leave request..."
            required
            error={errors.note}
          />
        </form>
      </Modal>

      {/* Visual Status Timeline Modal */}
      <Modal
        isOpen={timelineModal.isOpen && Boolean(timelineModal.data)}
        onClose={timelineModal.close}
        title={timelineModal.data ? `Leave Request #${timelineModal.data.request_id} Timeline` : 'Timeline'}
        subtitle={
          timelineModal.data
            ? `${timelineModal.data.type} · ${formatDate(timelineModal.data.from_date)} to ${formatDate(timelineModal.data.to_date)}`
            : ''
        }
        size="sm"
        footer={<Button variant="secondary" onClick={timelineModal.close}>Close</Button>}
      >
        {timelineModal.data && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CheckCircle size={20} weight="fill" color="var(--success-600)" />
              <div>
                <div className="fw-600">1. Application Submitted</div>
                <div className="text-muted" style={{ fontSize: 12 }}>{timelineModal.data.note || 'Reason recorded'}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Clock size={20} weight="fill" color={timelineModal.data.status === 'PENDING' ? 'var(--warning-600)' : 'var(--success-600)'} />
              <div>
                <div className="fw-600">2. Faculty / Admin Review</div>
                <div className="text-muted" style={{ fontSize: 12 }}>
                  {timelineModal.data.status === 'PENDING'
                    ? 'Awaiting decision from assigned faculty or administrator'
                    : `Reviewed by ${timelineModal.data.approver_name}`}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {timelineModal.data.status === 'APPROVED' ? (
                <CheckCircle size={20} weight="fill" color="var(--success-600)" />
              ) : timelineModal.data.status === 'REJECTED' ? (
                <XCircle size={20} weight="fill" color="var(--danger-600)" />
              ) : (
                <Clock size={20} color="var(--text-muted)" />
              )}
              <div>
                <div className="fw-600">3. Final Decision: {timelineModal.data.status}</div>
                {timelineModal.data.comment && (
                  <div className="text-muted" style={{ fontSize: 12 }}>Note: {timelineModal.data.comment}</div>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
