import React, { useState, useMemo } from 'react';
import { Plus, Trash } from '@phosphor-icons/react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { useModal } from '../../hooks/useModal';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FormField from '../../components/forms/FormField';
import { SESSION_STATUSES } from '../../data/schemaMeta';
import { formatDate, generateQrToken, todayIso } from '../../utils/formatters';

export default function ClassSessionsPage() {
  const { db, getOffering, getCourse, getFaculty, getSection, addRecord, deleteRecord } = useData();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState({ offering_id: '', slot_id: '', session_date: todayIso(), status: 'SCHEDULED' });
  const addModal = useModal();
  const deleteModal = useModal();

  const rows = useMemo(() => {
    return db.CLASS_SESSIONS.filter((s) => !statusFilter || s.status === statusFilter).map((s) => {
      const off = getOffering(s.offering_id);
      const course = off ? getCourse(off.course_id) : null;
      const fac = off ? getFaculty(off.faculty_id) : null;
      const sec = off ? getSection(off.section_id) : null;
      return {
        ...s,
        course_label: course ? `${course.code} — ${course.name}` : '—',
        faculty_name: fac?.name || '—',
        section_label: sec ? `Sec ${sec.name}` : '—',
      };
    });
  }, [db.CLASS_SESSIONS, statusFilter, getOffering, getCourse, getFaculty, getSection]);

  const handleSave = (e) => {
    e.preventDefault();
    const off = getOffering(form.offering_id);
    const course = off ? getCourse(off.course_id) : null;
    const slot = db.TIMETABLE_SLOTS.find((t) => String(t.offering_id) === String(form.offering_id));
    addRecord('CLASS_SESSIONS', 'session_id', {
      offering_id: Number(form.offering_id),
      slot_id: Number(form.slot_id) || slot?.slot_id || 1,
      session_date: form.session_date,
      status: form.status,
      qr_token: generateQrToken(course?.code || 'CLS'),
    });
    toast.success('Class session created');
    addModal.close();
  };

  const columns = [
    { key: 'session_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.session_id}</span> },
    { key: 'course_label', header: 'Course', sortable: true, render: (r) => <span className="fw-600">{r.course_label}</span> },
    { key: 'faculty_name', header: 'Faculty', sortable: true },
    { key: 'section_label', header: 'Section', sortable: true },
    { key: 'session_date', header: 'Date', sortable: true, render: (r) => <span className="tabular">{formatDate(r.session_date)}</span> },
    { key: 'qr_token', header: 'QR Token', render: (r) => <span className="mono text-muted">{r.qr_token}</span> },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <Badge status={r.status} dot /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Delete session" onClick={() => deleteModal.open(r)} />
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Class Sessions"
        subtitle="Manage CLASS_SESSIONS across all course offerings and timetable slots."
        actions={
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => {
              setForm({
                offering_id: db.COURSE_OFFERINGS[0]?.offering_id || '',
                slot_id: db.TIMETABLE_SLOTS[0]?.slot_id || '',
                session_date: todayIso(),
                status: 'SCHEDULED',
              });
              addModal.open(null);
            }}
          >
            Add Session
          </Button>
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        rowKey="session_id"
        searchKeys={['course_label', 'faculty_name', 'qr_token']}
        searchPlaceholder="Search sessions..."
        defaultSortKey="session_date"
        defaultSortDir="desc"
        filters={[
          { key: 'status', label: 'All Statuses', value: statusFilter, onChange: setStatusFilter, options: SESSION_STATUSES },
        ]}
      />

      <Modal
        isOpen={addModal.isOpen}
        onClose={addModal.close}
        title="Schedule Class Session"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={addModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="admin-sess-form">Create</Button>
          </>
        }
      >
        <form id="admin-sess-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField
            label="Course Offering"
            name="offering_id"
            type="select"
            value={form.offering_id}
            onChange={(e) => setForm({ ...form, offering_id: e.target.value })}
            options={db.COURSE_OFFERINGS.map((o) => {
              const c = getCourse(o.course_id);
              const s = getSection(o.section_id);
              return { value: o.offering_id, label: `${c?.code} — Sec ${s?.name}` };
            })}
            required
          />
          <FormField
            label="Session Date"
            name="session_date"
            type="date"
            value={form.session_date}
            onChange={(e) => setForm({ ...form, session_date: e.target.value })}
            required
          />
          <FormField
            label="Status"
            name="status"
            type="select"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={SESSION_STATUSES}
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Class Session"
        message={`Delete session #${deleteModal.data?.session_id} (${deleteModal.data?.course_label})?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteRecord('CLASS_SESSIONS', 'session_id', deleteModal.data.session_id);
          toast.success('Class session deleted');
        }}
      />
    </div>
  );
}
