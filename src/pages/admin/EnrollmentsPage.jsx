import React, { useState, useMemo } from 'react';
import { Plus, Trash, PencilSimple } from '@phosphor-icons/react';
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
import { ENROLLMENT_STATUSES } from '../../data/schemaMeta';

export default function EnrollmentsPage() {
  const {
    db,
    getStudent,
    getOffering,
    getCourse,
    getSection,
    addRecord,
    updateRecord,
    deleteRecord,
  } = useData();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState({ student_id: '', offering_id: '', status: 'ENROLLED' });
  const editModal = useModal();
  const deleteModal = useModal();

  const rows = useMemo(() => {
    return db.ENROLLMENTS.filter((e) => !statusFilter || e.status === statusFilter).map((e) => {
      const stu = getStudent(e.student_id);
      const off = getOffering(e.offering_id);
      const course = off ? getCourse(off.course_id) : null;
      const sec = off ? getSection(off.section_id) : null;
      return {
        ...e,
        student_name: stu?.name || '—',
        roll_no: stu?.roll_no || '—',
        course_label: course ? `${course.code} — ${course.name}` : '—',
        section_label: sec ? `Sec ${sec.name} (${sec.batch_year})` : '—',
        semester: off?.semester || '—',
      };
    });
  }, [db.ENROLLMENTS, statusFilter, getStudent, getOffering, getCourse, getSection]);

  const openAdd = () => {
    setForm({
      student_id: db.STUDENTS[0]?.student_id || '',
      offering_id: db.COURSE_OFFERINGS[0]?.offering_id || '',
      status: 'ENROLLED',
    });
    editModal.open(null);
  };

  const openEdit = (row) => {
    setForm({
      student_id: row.student_id,
      offering_id: row.offering_id,
      status: row.status,
    });
    editModal.open(row);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const payload = {
      student_id: Number(form.student_id),
      offering_id: Number(form.offering_id),
      status: form.status,
    };
    if (editModal.data) {
      updateRecord('ENROLLMENTS', 'enrollment_id', editModal.data.enrollment_id, payload);
      toast.success('Enrollment updated');
    } else {
      addRecord('ENROLLMENTS', 'enrollment_id', payload);
      toast.success('Student enrolled in course offering');
    }
    editModal.close();
  };

  const columns = [
    { key: 'enrollment_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.enrollment_id}</span> },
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
    { key: 'course_label', header: 'Course Offering', sortable: true, render: (r) => <span className="fw-600">{r.course_label}</span> },
    { key: 'section_label', header: 'Section', sortable: true },
    { key: 'semester', header: 'Sem', sortable: true, render: (r) => <span className="tabular">Sem {r.semester}</span> },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <Badge status={r.status} dot /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button variant="ghost" size="sm" iconOnly icon={PencilSimple} aria-label="Edit enrollment" onClick={() => openEdit(r)} />
          <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Remove enrollment" onClick={() => deleteModal.open(r)} />
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Enrollment Management"
        subtitle="Connect STUDENTS with COURSE_OFFERINGS via the ENROLLMENTS entity."
        actions={<Button variant="primary" icon={Plus} onClick={openAdd}>Enroll Student</Button>}
      />

      <DataTable
        data={rows}
        columns={columns}
        rowKey="enrollment_id"
        searchKeys={['student_name', 'roll_no', 'course_label', 'section_label']}
        searchPlaceholder="Search student or course..."
        filters={[
          { key: 'status', label: 'All Statuses', value: statusFilter, onChange: setStatusFilter, options: ENROLLMENT_STATUSES },
        ]}
      />

      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title={editModal.data ? 'Edit Enrollment' : 'Enroll Student'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="enr-form">Save</Button>
          </>
        }
      >
        <form id="enr-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField
            label="Student"
            name="student_id"
            type="select"
            value={form.student_id}
            onChange={(e) => setForm({ ...form, student_id: e.target.value })}
            options={db.STUDENTS.map((s) => ({ value: s.student_id, label: `${s.roll_no} — ${s.name}` }))}
            required
          />
          <FormField
            label="Course Offering"
            name="offering_id"
            type="select"
            value={form.offering_id}
            onChange={(e) => setForm({ ...form, offering_id: e.target.value })}
            options={db.COURSE_OFFERINGS.map((o) => {
              const c = getCourse(o.course_id);
              const s = getSection(o.section_id);
              return { value: o.offering_id, label: `${c?.code} — ${c?.name} (Sec ${s?.name})` };
            })}
            required
          />
          <FormField
            label="Status"
            name="status"
            type="select"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={ENROLLMENT_STATUSES}
            required
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Remove Enrollment"
        message={`Remove enrollment for ${deleteModal.data?.student_name} in ${deleteModal.data?.course_label}?`}
        confirmLabel="Remove"
        onConfirm={() => {
          deleteRecord('ENROLLMENTS', 'enrollment_id', deleteModal.data.enrollment_id);
          toast.success('Enrollment removed');
        }}
      />
    </div>
  );
}
