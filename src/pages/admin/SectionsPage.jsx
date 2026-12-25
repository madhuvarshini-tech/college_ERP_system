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

export default function SectionsPage() {
  const { db, getProgram, addRecord, updateRecord, deleteRecord } = useData();
  const { toast } = useToast();
  const [form, setForm] = useState({ program_id: '', batch_year: 2026, name: '' });
  const [errors, setErrors] = useState({});
  const editModal = useModal();
  const deleteModal = useModal();

  const rows = useMemo(
    () =>
      db.SECTIONS.map((s) => ({
        ...s,
        program_code: getProgram(s.program_id)?.code || '—',
        students_count: db.STUDENTS.filter((st) => st.section_id === s.section_id).length,
      })),
    [db, getProgram]
  );

  const openAdd = () => {
    setForm({ program_id: db.PROGRAMS[0]?.program_id || '', batch_year: 2026, name: '' });
    setErrors({});
    editModal.open(null);
  };

  const openEdit = (row) => {
    setForm({ program_id: row.program_id, batch_year: row.batch_year, name: row.name });
    setErrors({});
    editModal.open(row);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateFields({
      program_id: !isRequired(form.program_id) ? 'Select a program.' : '',
      batch_year: Number(form.batch_year) < 2000 ? 'Enter a valid batch year.' : '',
      name: !isRequired(form.name) ? 'Section name is required.' : '',
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      program_id: Number(form.program_id),
      batch_year: Number(form.batch_year),
      name: form.name.trim().toUpperCase(),
    };
    if (editModal.data) {
      updateRecord('SECTIONS', 'section_id', editModal.data.section_id, payload);
      toast.success('Section updated');
    } else {
      addRecord('SECTIONS', 'section_id', payload);
      toast.success('Section created');
    }
    editModal.close();
  };

  const columns = [
    { key: 'section_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.section_id}</span> },
    { key: 'program_code', header: 'Program', sortable: true, render: (r) => <Badge variant="navy">{r.program_code}</Badge> },
    { key: 'name', header: 'Section Name', sortable: true, render: (r) => <span className="fw-600">Section {r.name}</span> },
    { key: 'batch_year', header: 'Batch Year', sortable: true, render: (r) => <span className="tabular">{r.batch_year}</span> },
    { key: 'students_count', header: 'Enrolled Students', sortable: true, render: (r) => <span className="tabular">{r.students_count}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button variant="ghost" size="sm" iconOnly icon={PencilSimple} aria-label="Edit section" onClick={() => openEdit(r)} />
          <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Delete section" onClick={() => deleteModal.open(r)} />
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Section Management"
        subtitle="Manage SECTIONS entities assigned to academic programs and batch years."
        actions={<Button variant="primary" icon={Plus} onClick={openAdd}>Add Section</Button>}
      />
      <DataTable
        data={rows}
        columns={columns}
        rowKey="section_id"
        searchKeys={['program_code', 'name', 'batch_year']}
        searchPlaceholder="Search sections..."
      />
      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title={editModal.data ? 'Edit Section' : 'Add Section'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="sec-form">Save</Button>
          </>
        }
      >
        <form id="sec-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField
            label="Academic Program"
            name="program_id"
            type="select"
            value={form.program_id}
            onChange={(e) => setForm({ ...form, program_id: e.target.value })}
            options={db.PROGRAMS.map((p) => ({ value: p.program_id, label: p.code }))}
            required
            error={errors.program_id}
          />
          <FormField
            label="Batch Year"
            name="batch_year"
            type="number"
            min={2015}
            max={2040}
            value={form.batch_year}
            onChange={(e) => setForm({ ...form, batch_year: e.target.value })}
            required
            error={errors.batch_year}
          />
          <FormField
            label="Section Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. A, B, C"
            required
            error={errors.name}
          />
        </form>
      </Modal>
      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Section"
        message={`Delete Section ${deleteModal.data?.name} (${deleteModal.data?.batch_year})?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteRecord('SECTIONS', 'section_id', deleteModal.data.section_id);
          toast.success('Section deleted');
        }}
      />
    </div>
  );
}
