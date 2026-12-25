import React, { useMemo, useState } from 'react';
import { PencilSimple, ShieldWarning } from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { usePermissions } from '../../context/PermissionContext';
import { useToast } from '../../context/ToastContext';
import { useModal } from '../../hooks/useModal';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FormField from '../../components/forms/FormField';
import { ATTENDANCE_STATUSES } from '../../data/schemaMeta';
import { formatDate } from '../../utils/formatters';

export default function FacultyCorrectionsPage() {
  const { user, role } = useAuth();
  const { db, getSession, getOffering, getCourse, getStudent, updateAttendanceStatus } = useData();
  const { hasPermission } = usePermissions();
  const { toast } = useToast();
  const editModal = useModal();

  const canCorrect = hasPermission(role, 'attendanceCorrections', 'edit');

  const [newStatus, setNewStatus] = useState('PRESENT');
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');

  const myOfferingIds = useMemo(
    () =>
      new Set(
        db.COURSE_OFFERINGS.filter((o) => o.faculty_id === user?.linked_id).map((o) => o.offering_id)
      ),
    [db.COURSE_OFFERINGS, user]
  );

  const rows = useMemo(() => {
    return db.ATTENDANCE_RECORDS.map((r) => {
      const sess = getSession(r.session_id);
      const off = sess ? getOffering(sess.offering_id) : null;
      if (!off || !myOfferingIds.has(off.offering_id)) return null;
      const course = getCourse(off.course_id);
      const stu = getStudent(r.student_id);
      return {
        ...r,
        student_name: stu?.name || '—',
        roll_no: stu?.roll_no || '—',
        course_label: course ? `${course.code} — ${course.name}` : '—',
        session_date: sess?.session_date || '',
      };
    }).filter(Boolean);
  }, [db.ATTENDANCE_RECORDS, myOfferingIds, getSession, getOffering, getCourse, getStudent]);

  const openCorrection = (row) => {
    if (!canCorrect) {
      toast.error('Permission Denied', 'Administrator has disabled attendance corrections for Faculty.');
      return;
    }
    setNewStatus(row.status);
    setReason('');
    setReasonError('');
    editModal.open(row);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!canCorrect) {
      toast.error('Permission Denied', 'Attendance correction permission is currently disabled.');
      return;
    }
    if (!reason.trim()) {
      setReasonError('A reason is required when modifying an existing attendance record.');
      return;
    }
    updateAttendanceStatus(editModal.data.record_id, newStatus, {
      changedBy: user?.display_name || 'Faculty Member',
      reason: reason.trim(),
    });
    toast.success(
      'Attendance corrected & audited',
      `${editModal.data.student_name}: ${editModal.data.status} → ${newStatus}`
    );
    editModal.close();
  };

  const columns = [
    { key: 'record_id', header: 'Record ID', sortable: true, render: (r) => <span className="mono">#{r.record_id}</span> },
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
    { key: 'session_date', header: 'Date', sortable: true, render: (r) => <span className="tabular">{formatDate(r.session_date)}</span> },
    { key: 'status', header: 'Current Status', sortable: true, render: (r) => <Badge status={r.status} dot /> },
    {
      key: 'actions',
      header: 'Correction',
      render: (r) => (
        <Button
          variant="secondary"
          size="sm"
          icon={PencilSimple}
          disabled={!canCorrect}
          onClick={() => openCorrection(r)}
        >
          Correct
        </Button>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Attendance Corrections"
        subtitle="Modify eligible attendance records for your assigned courses. Every change requires a reason and writes to ATTENDANCE_AUDIT_LOG."
      />

      {!canCorrect && (
        <div className="alert-banner warning" role="alert">
          <ShieldWarning size={18} weight="fill" style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            <strong>Attendance Corrections Disabled:</strong> The Administrator has currently disabled{' '}
            <em>Attendance Corrections (Edit)</em> for the Faculty role in Role &amp; Permission Management.
          </span>
        </div>
      )}

      <DataTable
        data={rows}
        columns={columns}
        rowKey="record_id"
        searchKeys={['student_name', 'roll_no', 'course_label']}
        searchPlaceholder="Search student or course..."
        defaultSortKey="session_date"
        defaultSortDir="desc"
      />

      <Modal
        isOpen={editModal.isOpen && Boolean(editModal.data)}
        onClose={editModal.close}
        title="Correct Attendance Record"
        subtitle="Requires a modification reason for the audit log."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="fac-correct-form">Save Correction</Button>
          </>
        }
      >
        {editModal.data && (
          <form id="fac-correct-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">Student</span>
                <span className="detail-value">{editModal.data.student_name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Previous Status</span>
                <span><Badge status={editModal.data.status} dot /></span>
              </div>
            </div>
            <FormField
              label="Updated Status"
              name="newStatus"
              type="select"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              options={ATTENDANCE_STATUSES}
              required
            />
            <FormField
              label="Reason for Modification"
              name="reason"
              type="textarea"
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (reasonError) setReasonError('');
              }}
              placeholder="e.g. Student presented valid medical slip / QR scan failed"
              required
              error={reasonError}
            />
          </form>
        )}
      </Modal>
    </div>
  );
}
