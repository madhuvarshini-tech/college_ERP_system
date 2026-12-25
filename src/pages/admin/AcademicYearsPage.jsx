import React, { useState } from 'react';
import { Plus, PencilSimple, Trash } from '@phosphor-icons/react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { useModal } from '../../hooks/useModal';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FormField from '../../components/forms/FormField';
import { formatDate } from '../../utils/formatters';
import { isRequired, isDateOrderValid, validateFields } from '../../utils/validators';

export default function AcademicYearsPage() {
  const { db, addRecord, updateRecord, deleteRecord } = useData();
  const { toast } = useToast();
  const [form, setForm] = useState({ label: '', start_date: '', end_date: '' });
  const [errors, setErrors] = useState({});
  const editModal = useModal();
  const deleteModal = useModal();

  const openAdd = () => {
    setForm({ label: '', start_date: '2027-08-01', end_date: '2028-05-31' });
    setErrors({});
    editModal.open(null);
  };

  const openEdit = (row) => {
    setForm({ label: row.label, start_date: row.start_date, end_date: row.end_date });
    setErrors({});
    editModal.open(row);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateFields({
      label: !isRequired(form.label) ? 'Academic year label is required.' : '',
      start_date: !isRequired(form.start_date) ? 'Start date is required.' : '',
      end_date: !isDateOrderValid(form.start_date, form.end_date)
        ? 'End date must be on or after the start date.'
        : '',
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      label: form.label.trim(),
      start_date: form.start_date,
      end_date: form.end_date,
    };
    if (editModal.data) {
      updateRecord('ACADEMIC_YEARS', 'academic_year_id', editModal.data.academic_year_id, payload);
      toast.success('Academic year updated', payload.label);
    } else {
      addRecord('ACADEMIC_YEARS', 'academic_year_id', payload);
      toast.success('Academic year added', payload.label);
    }
    editModal.close();
  };

  const columns = [
    { key: 'academic_year_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.academic_year_id}</span> },
    { key: 'label', header: 'Academic Year Label', sortable: true, render: (r) => <span className="fw-600">{r.label}</span> },
    { key: 'start_date', header: 'Start Date', sortable: true, render: (r) => <span className="tabular">{formatDate(r.start_date)}</span> },
    { key: 'end_date', header: 'End Date', sortable: true, render: (r) => <span className="tabular">{formatDate(r.end_date)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button variant="ghost" size="sm" iconOnly icon={PencilSimple} aria-label="Edit academic year" onClick={() => openEdit(r)} />
          <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Delete academic year" onClick={() => deleteModal.open(r)} />
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Academic Year Management"
        subtitle="Manage ACADEMIC_YEARS entities (academic_year_id, label, start_date, end_date)."
        actions={<Button variant="primary" icon={Plus} onClick={openAdd}>Add Academic Year</Button>}
      />
      <DataTable
        data={db.ACADEMIC_YEARS}
        columns={columns}
        rowKey="academic_year_id"
        searchKeys={['label']}
        searchPlaceholder="Search academic years..."
      />
      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title={editModal.data ? 'Edit Academic Year' : 'Add Academic Year'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="ay-form">Save</Button>
          </>
        }
      >
        <form id="ay-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField
            label="Label"
            name="label"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            placeholder="e.g. 2027–2028"
            required
            error={errors.label}
          />
          <FormField
            label="Start Date"
            name="start_date"
            type="date"
            value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
            required
            error={errors.start_date}
          />
          <FormField
            label="End Date"
            name="end_date"
            type="date"
            value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
            required
            error={errors.end_date}
          />
        </form>
      </Modal>
      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Academic Year"
        message={`Delete academic year "${deleteModal.data?.label}"?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteRecord('ACADEMIC_YEARS', 'academic_year_id', deleteModal.data.academic_year_id);
          toast.success('Academic year deleted');
        }}
      />
    </div>
  );
}
