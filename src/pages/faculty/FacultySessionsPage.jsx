import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, QrCode } from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { useModal } from '../../hooks/useModal';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FormField from '../../components/forms/FormField';
import { formatDate, generateQrToken, todayIso } from '../../utils/formatters';

export default function FacultySessionsPage() {
  const { user } = useAuth();
  const { db, getCourse, getSection, addRecord } = useData();
  const { toast } = useToast();
  const addModal = useModal();

  const myOfferings = useMemo(
    () => db.COURSE_OFFERINGS.filter((o) => o.faculty_id === user?.linked_id),
    [db.COURSE_OFFERINGS, user]
  );
  const myOfferingIds = useMemo(() => new Set(myOfferings.map((o) => o.offering_id)), [myOfferings]);

  const [form, setForm] = useState({ offering_id: '', slot_id: '', session_date: todayIso(), status: 'SCHEDULED' });

  const rows = useMemo(() => {
    return db.CLASS_SESSIONS.filter((s) => myOfferingIds.has(s.offering_id)).map((s) => {
      const off = myOfferings.find((o) => o.offering_id === s.offering_id);
      const course = off ? getCourse(off.course_id) : null;
      const sec = off ? getSection(off.section_id) : null;
      const markedCount = db.ATTENDANCE_RECORDS.filter((r) => r.session_id === s.session_id).length;
      return {
        ...s,
        course_label: course ? `${course.code} — ${course.name}` : '—',
        section_label: sec ? `Sec ${sec.name} (${sec.batch_year})` : '—',
        marked_count: markedCount,
      };
    });
  }, [db, myOfferings, myOfferingIds, getCourse, getSection]);

  const offeringSlots = db.TIMETABLE_SLOTS.filter((t) => String(t.offering_id) === String(form.offering_id));

  const handleCreate = (e) => {
    e.preventDefault();
    const off = myOfferings.find((o) => o.offering_id === Number(form.offering_id));
    const course = off ? getCourse(off.course_id) : null;
    addRecord('CLASS_SESSIONS', 'session_id', {
      offering_id: Number(form.offering_id),
      slot_id: Number(form.slot_id) || offeringSlots[0]?.slot_id || 1,
      session_date: form.session_date,
      status: form.status,
      qr_token: generateQrToken(course?.code || 'CLS'),
    });
    toast.success('Class session created', `Scheduled for ${formatDate(form.session_date)}.`);
    addModal.close();
  };

  const columns = [
    { key: 'session_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.session_id}</span> },
    { key: 'course_label', header: 'Course', sortable: true, render: (r) => <span className="fw-600">{r.course_label}</span> },
    { key: 'section_label', header: 'Section', sortable: true },
    { key: 'session_date', header: 'Date', sortable: true, render: (r) => <span className="tabular">{formatDate(r.session_date)}</span> },
    { key: 'qr_token', header: 'QR Token', render: (r) => <span className="mono text-muted">{r.qr_token}</span> },
    { key: 'marked_count', header: 'Marked', sortable: true, render: (r) => <span className="tabular">{r.marked_count} students</span> },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <Badge status={r.status} dot /> },
    {
      key: 'actions',
      header: 'Attendance',
      render: (r) => (
        <Link to={`/faculty/attendance?session=${r.session_id}`}>
          <Button variant="secondary" size="sm" icon={QrCode}>
            {r.status === 'COMPLETED' ? 'Edit' : 'Mark'}
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Class Sessions"
        subtitle="Scheduled and completed CLASS_SESSIONS for your assigned course offerings."
        actions={
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => {
              const firstOff = myOfferings[0]?.offering_id || '';
              const firstSlot = db.TIMETABLE_SLOTS.find((t) => t.offering_id === firstOff)?.slot_id || '';
              setForm({ offering_id: firstOff, slot_id: firstSlot, session_date: todayIso(), status: 'SCHEDULED' });
              addModal.open(null);
            }}
          >
            Schedule Session
          </Button>
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        rowKey="session_id"
        searchKeys={['course_label', 'section_label', 'qr_token']}
        searchPlaceholder="Search class sessions..."
        defaultSortKey="session_date"
        defaultSortDir="desc"
      />

      <Modal
        isOpen={addModal.isOpen}
        onClose={addModal.close}
        title="Schedule Class Session"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={addModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="sess-form">Create Session</Button>
          </>
        }
      >
        <form id="sess-form" onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField
            label="Course Offering"
            name="offering_id"
            type="select"
            value={form.offering_id}
            onChange={(e) => {
              const oid = e.target.value;
              const slot = db.TIMETABLE_SLOTS.find((t) => String(t.offering_id) === String(oid));
              setForm({ ...form, offering_id: oid, slot_id: slot?.slot_id || '' });
            }}
            options={myOfferings.map((o) => {
              const c = getCourse(o.course_id);
              const s = getSection(o.section_id);
              return { value: o.offering_id, label: `${c?.code} — Sec ${s?.name}` };
            })}
            required
          />
          <FormField
            label="Timetable Slot"
            name="slot_id"
            type="select"
            value={form.slot_id}
            onChange={(e) => setForm({ ...form, slot_id: e.target.value })}
            options={offeringSlots.map((t) => ({
              value: t.slot_id,
              label: `${t.day_of_week} Period ${t.period_no} · Room ${t.room}`,
            }))}
            placeholder="Default slot"
          />
          <FormField
            label="Session Date"
            name="session_date"
            type="date"
            value={form.session_date}
            onChange={(e) => setForm({ ...form, session_date: e.target.value })}
            required
          />
        </form>
      </Modal>
    </div>
  );
}
