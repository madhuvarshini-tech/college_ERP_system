import React, { useState, useMemo } from 'react';
import { Plus, PencilSimple, Trash } from '@phosphor-icons/react';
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

export default function CourseOfferingsPage() {
  const { db, getCourse, getFaculty, getSection, getProgram, getAcademicYear, addRecord, updateRecord, deleteRecord } = useData();
  const { toast } = useToast();
  const [form, setForm] = useState({ course_id: '', faculty_id: '', section_id: '', academic_year_id: '', semester: 5 });
  const editModal = useModal();
  const deleteModal = useModal();

  const rows = useMemo(
    () =>
      db.COURSE_OFFERINGS.map((o) => {
        const c = getCourse(o.course_id);
        const f = getFaculty(o.faculty_id);
        const s = getSection(o.section_id);
        const p = s ? getProgram(s.program_id) : null;
        const ay = getAcademicYear(o.academic_year_id);
        const enrolled = db.ENROLLMENTS.filter((e) => e.offering_id === o.offering_id && e.status === 'ENROLLED').length;
        return {
          ...o,
          course_label: c ? `${c.code} — ${c.name}` : '—',
          course_code: c?.code || '—',
          faculty_name: f?.name || '—',
          section_label: s ? `${p?.code || ''} · Sec ${s.name} (${s.batch_year})` : '—',
          ay_label: ay?.label || '—',
          enrolled_count: enrolled,
        };
      }),
    [db, getCourse, getFaculty, getSection, getProgram, getAcademicYear]
  );

  const openAdd = () => {
    setForm({
      course_id: db.COURSES[0]?.course_id || '',
      faculty_id: db.FACULTY[0]?.faculty_id || '',
      section_id: db.SECTIONS[0]?.section_id || '',
      academic_year_id: db.ACADEMIC_YEARS[db.ACADEMIC_YEARS.length - 1]?.academic_year_id || '',
      semester: 5,
    });
    editModal.open(null);
  };

  const openEdit = (row) => {
    setForm({
      course_id: row.course_id,
      faculty_id: row.faculty_id,
      section_id: row.section_id,
      academic_year_id: row.academic_year_id,
      semester: row.semester,
    });
    editModal.open(row);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const payload = {
      course_id: Number(form.course_id),
      faculty_id: Number(form.faculty_id),
      section_id: Number(form.section_id),
      academic_year_id: Number(form.academic_year_id),
      semester: Number(form.semester),
    };
    if (editModal.data) {
      updateRecord('COURSE_OFFERINGS', 'offering_id', editModal.data.offering_id, payload);
      toast.success('Course offering updated');
    } else {
      addRecord('COURSE_OFFERINGS', 'offering_id', payload);
      toast.success('Course offering assigned');
    }
    editModal.close();
  };

  const columns = [
    { key: 'offering_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.offering_id}</span> },
    { key: 'course_label', header: 'Course', sortable: true, render: (r) => <span className="fw-600">{r.course_label}</span> },
    { key: 'faculty_name', header: 'Faculty Member', sortable: true },
    { key: 'section_label', header: 'Section', sortable: true },
    { key: 'ay_label', header: 'Academic Year', sortable: true, render: (r) => <Badge variant="neutral">{r.ay_label}</Badge> },
    { key: 'semester', header: 'Sem', sortable: true, render: (r) => <span className="tabular">Sem {r.semester}</span> },
    { key: 'enrolled_count', header: 'Enrolled', sortable: true, render: (r) => <Badge variant="info">{r.enrolled_count} students</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button variant="ghost" size="sm" iconOnly icon={PencilSimple} aria-label="Edit offering" onClick={() => openEdit(r)} />
          <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Delete offering" onClick={() => deleteModal.open(r)} />
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Course Offering Management"
        subtitle="Connect COURSES, FACULTY, SECTIONS, and ACADEMIC_YEARS for semester delivery."
        actions={<Button variant="primary" icon={Plus} onClick={openAdd}>Add Offering</Button>}
      />
      <DataTable
        data={rows}
        columns={columns}
        rowKey="offering_id"
        searchKeys={['course_label', 'faculty_name', 'section_label', 'ay_label']}
        searchPlaceholder="Search course offerings..."
      />
      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title={editModal.data ? 'Edit Course Offering' : 'Assign Course Offering'}
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="off-form">Save</Button>
          </>
        }
      >
        <form id="off-form" onSubmit={handleSave} className="form-grid">
          <FormField
            label="Course"
            name="course_id"
            type="select"
            value={form.course_id}
            onChange={(e) => setForm({ ...form, course_id: e.target.value })}
            options={db.COURSES.map((c) => ({ value: c.course_id, label: `${c.code} — ${c.name}` }))}
            required
            span2
          />
          <FormField
            label="Faculty Member"
            name="faculty_id"
            type="select"
            value={form.faculty_id}
            onChange={(e) => setForm({ ...form, faculty_id: e.target.value })}
            options={db.FACULTY.map((f) => ({ value: f.faculty_id, label: `${f.name} (${f.employee_no})` }))}
            required
          />
          <FormField
            label="Section"
            name="section_id"
            type="select"
            value={form.section_id}
            onChange={(e) => setForm({ ...form, section_id: e.target.value })}
            options={db.SECTIONS.map((s) => {
              const p = getProgram(s.program_id);
              return { value: s.section_id, label: `${p?.code} · Sec ${s.name} (${s.batch_year})` };
            })}
            required
          />
          <FormField
            label="Academic Year"
            name="academic_year_id"
            type="select"
            value={form.academic_year_id}
            onChange={(e) => setForm({ ...form, academic_year_id: e.target.value })}
            options={db.ACADEMIC_YEARS.map((y) => ({ value: y.academic_year_id, label: y.label }))}
            required
          />
          <FormField
            label="Semester"
            name="semester"
            type="number"
            min={1}
            max={10}
            value={form.semester}
            onChange={(e) => setForm({ ...form, semester: e.target.value })}
            required
          />
        </form>
      </Modal>
      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Course Offering"
        message={`Remove offering #${deleteModal.data?.offering_id} (${deleteModal.data?.course_code})?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteRecord('COURSE_OFFERINGS', 'offering_id', deleteModal.data.offering_id);
          toast.success('Course offering deleted');
        }}
      />
    </div>
  );
}
