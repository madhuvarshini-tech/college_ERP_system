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
import { isRequired, validateFields } from '../../utils/validators';

export default function DepartmentsPage() {
  const { db, addRecord, updateRecord, deleteRecord } = useData();
  const { toast } = useToast();
  const [form, setForm] = useState({ code: '', name: '' });
  const [errors, setErrors] = useState({});
  const editModal = useModal();
  const deleteModal = useModal();

  const rows = useMemo(
    () =>
      db.DEPARTMENTS.map((d) => ({
        ...d,
        programs_count: db.PROGRAMS.filter((p) => p.department_id === d.department_id).length,
        faculty_count: db.FACULTY.filter((f) => f.department_id === d.department_id).length,
        courses_count: db.COURSES.filter((c) => c.department_id === d.department_id).length,
      })),
    [db]
  );

  const openAdd = () => {
    setForm({ code: '', name: '' });
    setErrors({});
    editModal.open(null);
  };

  const openEdit = (row) => {
    setForm({ code: row.code, name: row.name });
    setErrors({});
    editModal.open(row);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateFields({
      code: !isRequired(form.code) ? 'Department code is required.' : '',
      name: !isRequired(form.name) ? 'Department name is required.' : '',
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = { code: form.code.trim().toUpperCase(), name: form.name.trim() };
    if (editModal.data) {
      updateRecord('DEPARTMENTS', 'department_id', editModal.data.department_id, payload);
      toast.success('Department updated', payload.name);
    } else {
      addRecord('DEPARTMENTS', 'department_id', payload);
      toast.success('Department added', payload.name);
    }
    editModal.close();
  };

  const columns = [
    { key: 'department_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.department_id}</span> },
    { key: 'code', header: 'Code', sortable: true, render: (r) => <Badge variant="navy">{r.code}</Badge> },
    { key: 'name', header: 'Department Name', sortable: true, render: (r) => <span className="fw-600">{r.name}</span> },
    { key: 'programs_count', header: 'Programs', sortable: true, render: (r) => <span className="tabular">{r.programs_count}</span> },
    { key: 'faculty_count', header: 'Faculty', sortable: true, render: (r) => <span className="tabular">{r.faculty_count}</span> },
    { key: 'courses_count', header: 'Courses', sortable: true, render: (r) => <span className="tabular">{r.courses_count}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button variant="ghost" size="sm" iconOnly icon={PencilSimple} aria-label="Edit department" onClick={() => openEdit(r)} />
          <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Delete department" onClick={() => deleteModal.open(r)} />
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Department Management"
        subtitle="Manage DEPARTMENTS entities linked to programs, faculty members, and courses."
        actions={<Button variant="primary" icon={Plus} onClick={openAdd}>Add Department</Button>}
      />

      <DataTable
        data={rows}
        columns={columns}
        rowKey="department_id"
        searchKeys={['code', 'name']}
        searchPlaceholder="Search departments..."
        defaultSortKey="code"
      />

      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title={editModal.data ? 'Edit Department' : 'Add Department'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="dept-form">Save</Button>
          </>
        }
      >
        <form id="dept-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField
            label="Department Code"
            name="code"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="e.g. AI"
            required
            error={errors.code}
          />
          <FormField
            label="Department Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Artificial Intelligence & Data Science"
            required
            error={errors.name}
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Department"
        message={`Delete department "${deleteModal.data?.name}" (${deleteModal.data?.code})?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteRecord('DEPARTMENTS', 'department_id', deleteModal.data.department_id);
          toast.success('Department deleted');
        }}
      />
    </div>
  );
}
