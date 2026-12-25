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
import { PROGRAM_TITLES } from '../../data/schemaMeta';
import { isRequired, validateFields } from '../../utils/validators';

export default function ProgramsPage() {
  const { db, getDept, addRecord, updateRecord, deleteRecord } = useData();
  const { toast } = useToast();
  const [form, setForm] = useState({ department_id: '', code: '', duration_sem: 8 });
  const [errors, setErrors] = useState({});
  const editModal = useModal();
  const deleteModal = useModal();

  const rows = useMemo(
    () =>
      db.PROGRAMS.map((p) => {
        const dept = getDept(p.department_id);
        return {
          ...p,
          title: PROGRAM_TITLES[p.code] || p.code,
          department_name: dept ? `${dept.code} — ${dept.name}` : '—',
          sections_count: db.SECTIONS.filter((s) => s.program_id === p.program_id).length,
          students_count: db.STUDENTS.filter((s) => s.program_id === p.program_id).length,
        };
      }),
    [db, getDept]
  );

  const openAdd = () => {
    setForm({ department_id: db.DEPARTMENTS[0]?.department_id || '', code: '', duration_sem: 8 });
    setErrors({});
    editModal.open(null);
  };

  const openEdit = (row) => {
    setForm({ department_id: row.department_id, code: row.code, duration_sem: row.duration_sem });
    setErrors({});
    editModal.open(row);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateFields({
      department_id: !isRequired(form.department_id) ? 'Select a department.' : '',
      code: !isRequired(form.code) ? 'Program code is required.' : '',
      duration_sem: Number(form.duration_sem) < 1 ? 'Enter valid semester duration.' : '',
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      department_id: Number(form.department_id),
      code: form.code.trim().toUpperCase(),
      duration_sem: Number(form.duration_sem),
    };
    if (editModal.data) {
      updateRecord('PROGRAMS', 'program_id', editModal.data.program_id, payload);
      toast.success('Program updated', payload.code);
    } else {
      addRecord('PROGRAMS', 'program_id', payload);
      toast.success('Program added', payload.code);
    }
    editModal.close();
  };

  const columns = [
    { key: 'program_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.program_id}</span> },
    {
      key: 'code',
      header: 'Program Code',
      sortable: true,
      render: (r) => (
        <div>
          <Badge variant="navy">{r.code}</Badge>
          {r.title !== r.code && <div className="text-muted" style={{ fontSize: 11.5, marginTop: 3 }}>{r.title}</div>}
        </div>
      ),
    },
    { key: 'department_name', header: 'Department', sortable: true },
    { key: 'duration_sem', header: 'Duration', sortable: true, render: (r) => <span className="tabular">{r.duration_sem} Semesters</span> },
    { key: 'sections_count', header: 'Sections', sortable: true, render: (r) => <span className="tabular">{r.sections_count}</span> },
    { key: 'students_count', header: 'Students', sortable: true, render: (r) => <span className="tabular">{r.students_count}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button variant="ghost" size="sm" iconOnly icon={PencilSimple} aria-label="Edit program" onClick={() => openEdit(r)} />
          <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Delete program" onClick={() => deleteModal.open(r)} />
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Program Management"
        subtitle="Manage PROGRAMS entities (program_id, department_id, code, duration_sem)."
        actions={<Button variant="primary" icon={Plus} onClick={openAdd}>Add Program</Button>}
      />
      <DataTable
        data={rows}
        columns={columns}
        rowKey="program_id"
        searchKeys={['code', 'title', 'department_name']}
        searchPlaceholder="Search programs..."
        defaultSortKey="code"
      />
      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title={editModal.data ? 'Edit Program' : 'Add Program'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="prog-form">Save</Button>
          </>
        }
      >
        <form id="prog-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
          <FormField
            label="Program Code"
            name="code"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="e.g. BTECH-AI"
            required
            error={errors.code}
          />
          <FormField
            label="Duration (Semesters)"
            name="duration_sem"
            type="number"
            min={1}
            max={12}
            value={form.duration_sem}
            onChange={(e) => setForm({ ...form, duration_sem: e.target.value })}
            required
            error={errors.duration_sem}
          />
        </form>
      </Modal>
      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Program"
        message={`Delete program "${deleteModal.data?.code}"?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteRecord('PROGRAMS', 'program_id', deleteModal.data.program_id);
          toast.success('Program deleted');
        }}
      />
    </div>
  );
}
