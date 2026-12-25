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
import { COURSE_TYPES } from '../../data/schemaMeta';
import { isRequired, validateFields } from '../../utils/validators';

export default function CoursesPage() {
  const { db, getDept, addRecord, updateRecord, deleteRecord } = useData();
  const { toast } = useToast();
  const [typeFilter, setTypeFilter] = useState('');
  const [form, setForm] = useState({ department_id: '', code: '', name: '', type: 'THEORY' });
  const [errors, setErrors] = useState({});
  const editModal = useModal();
  const deleteModal = useModal();

  const rows = useMemo(
    () =>
      db.COURSES.filter((c) => !typeFilter || c.type === typeFilter).map((c) => ({
        ...c,
        department_name: getDept(c.department_id)?.name || '—',
      })),
    [db, typeFilter, getDept]
  );

  const openAdd = () => {
    setForm({ department_id: db.DEPARTMENTS[0]?.department_id || '', code: '', name: '', type: 'THEORY' });
    setErrors({});
    editModal.open(null);
  };

  const openEdit = (row) => {
    setForm({ department_id: row.department_id, code: row.code, name: row.name, type: row.type });
    setErrors({});
    editModal.open(row);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateFields({
      department_id: !isRequired(form.department_id) ? 'Select a department.' : '',
      code: !isRequired(form.code) ? 'Course code is required.' : '',
      name: !isRequired(form.name) ? 'Course name is required.' : '',
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      department_id: Number(form.department_id),
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      type: form.type,
    };
    if (editModal.data) {
      updateRecord('COURSES', 'course_id', editModal.data.course_id, payload);
      toast.success('Course updated', payload.code);
    } else {
      addRecord('COURSES', 'course_id', payload);
      toast.success('Course added', payload.code);
    }
    editModal.close();
  };

  const columns = [
    { key: 'code', header: 'Code', sortable: true, render: (r) => <span className="mono fw-600">{r.code}</span> },
    { key: 'name', header: 'Course Name', sortable: true, render: (r) => <span className="fw-600">{r.name}</span> },
    { key: 'type', header: 'Type', sortable: true, render: (r) => <Badge status={r.type} /> },
    { key: 'department_name', header: 'Department', sortable: true },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button variant="ghost" size="sm" iconOnly icon={PencilSimple} aria-label="Edit course" onClick={() => openEdit(r)} />
          <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Delete course" onClick={() => deleteModal.open(r)} />
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Course Management"
        subtitle="Manage COURSES entities including codes, titles, types, and owning departments."
        actions={<Button variant="primary" icon={Plus} onClick={openAdd}>Add Course</Button>}
      />
      <DataTable
        data={rows}
        columns={columns}
        rowKey="course_id"
        searchKeys={['code', 'name', 'department_name']}
        searchPlaceholder="Search courses..."
        filters={[
          { key: 'type', label: 'All Types', value: typeFilter, onChange: setTypeFilter, options: COURSE_TYPES },
        ]}
      />
      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title={editModal.data ? 'Edit Course' : 'Add Course'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="course-form">Save</Button>
          </>
        }
      >
        <form id="course-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField
            label="Course Code"
            name="code"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="e.g. CS506"
            required
            error={errors.code}
          />
          <FormField
            label="Course Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Software Engineering"
            required
            error={errors.name}
          />
          <FormField
            label="Course Type"
            name="type"
            type="select"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            options={COURSE_TYPES}
          />
          <FormField
            label="Department"
            name="department_id"
            type="select"
            value={form.department_id}
            onChange={(e) => setForm({ ...form, department_id: e.target.value })}
            options={db.DEPARTMENTS.map((d) => ({ value: d.department_id, label: `${d.code} — ${d.name}` }))}
            required
            error={errors.department_id}
          />
        </form>
      </Modal>
      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Course"
        message={`Delete course "${deleteModal.data?.code} — ${deleteModal.data?.name}"?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteRecord('COURSES', 'course_id', deleteModal.data.course_id);
          toast.success('Course deleted');
        }}
      />
    </div>
  );
}
