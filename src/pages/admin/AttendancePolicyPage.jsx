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
import { formatDate } from '../../utils/formatters';
import { isValidPercentage, validateFields, isRequired } from '../../utils/validators';

export default function AttendancePolicyPage() {
  const { db, getProgram, addRecord, updateRecord, deleteRecord } = useData();
  const { toast } = useToast();
  const [form, setForm] = useState({ program_id: '', min_percentage: 75, effective_from: '2026-08-01' });
  const [errors, setErrors] = useState({});
  const editModal = useModal();
  const deleteModal = useModal();

  const rows = useMemo(
    () =>
      db.ATTENDANCE_POLICY.map((p) => {
        const prog = getProgram(p.program_id);
        return {
          ...p,
          program_code: prog?.code || '—',
          program_title: prog ? PROGRAM_TITLES[prog.code] || prog.code : '—',
        };
      }),
    [db.ATTENDANCE_POLICY, getProgram]
  );

  const openAdd = () => {
    setForm({ program_id: db.PROGRAMS[0]?.program_id || '', min_percentage: 75, effective_from: '2026-08-01' });
    setErrors({});
    editModal.open(null);
  };

  const openEdit = (row) => {
    setForm({
      program_id: row.program_id,
      min_percentage: row.min_percentage,
      effective_from: row.effective_from,
    });
    setErrors({});
    editModal.open(row);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateFields({
      program_id: !isRequired(form.program_id) ? 'Select a program.' : '',
      min_percentage: !isValidPercentage(form.min_percentage) ? 'Enter a value between 0 and 100.' : '',
      effective_from: !isRequired(form.effective_from) ? 'Effective date is required.' : '',
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      program_id: Number(form.program_id),
      min_percentage: Number(form.min_percentage),
      effective_from: form.effective_from,
    };
    if (editModal.data) {
      updateRecord('ATTENDANCE_POLICY', 'policy_id', editModal.data.policy_id, payload);
      toast.success('Policy updated');
    } else {
      addRecord('ATTENDANCE_POLICY', 'policy_id', payload);
      toast.success('Policy added');
    }
    editModal.close();
  };

  const columns = [
    { key: 'policy_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.policy_id}</span> },
    {
      key: 'program_code',
      header: 'Program',
      sortable: true,
      render: (r) => (
        <div>
          <Badge variant="navy">{r.program_code}</Badge>
          {r.program_title !== r.program_code && (
            <div className="text-muted" style={{ fontSize: 11.5, marginTop: 3 }}>{r.program_title}</div>
          )}
        </div>
      ),
    },
    {
      key: 'min_percentage',
      header: 'Minimum Required',
      sortable: true,
      render: (r) => <Badge variant="info">{r.min_percentage}%</Badge>,
    },
    { key: 'effective_from', header: 'Effective From', sortable: true, render: (r) => <span className="tabular">{formatDate(r.effective_from)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button variant="ghost" size="sm" iconOnly icon={PencilSimple} aria-label="Edit policy" onClick={() => openEdit(r)} />
          <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Delete policy" onClick={() => deleteModal.open(r)} />
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Attendance Policy Management"
        subtitle="Configure minimum attendance thresholds per program (ATTENDANCE_POLICY)."
        actions={<Button variant="primary" icon={Plus} onClick={openAdd}>Add Policy</Button>}
      />
      <DataTable
        data={rows}
        columns={columns}
        rowKey="policy_id"
        searchKeys={['program_code', 'program_title']}
        searchPlaceholder="Search program policies..."
      />
      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title={editModal.data ? 'Edit Attendance Policy' : 'Add Attendance Policy'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="policy-form">Save</Button>
          </>
        }
      >
        <form id="policy-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField
            label="Program"
            name="program_id"
            type="select"
            value={form.program_id}
            onChange={(e) => setForm({ ...form, program_id: e.target.value })}
            options={db.PROGRAMS.map((p) => ({ value: p.program_id, label: p.code }))}
            required
            error={errors.program_id}
          />
          <FormField
            label="Minimum Attendance (%)"
            name="min_percentage"
            type="number"
            min={0}
            max={100}
            value={form.min_percentage}
            onChange={(e) => setForm({ ...form, min_percentage: e.target.value })}
            required
            error={errors.min_percentage}
          />
          <FormField
            label="Effective From"
            name="effective_from"
            type="date"
            value={form.effective_from}
            onChange={(e) => setForm({ ...form, effective_from: e.target.value })}
            required
            error={errors.effective_from}
          />
        </form>
      </Modal>
      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Policy"
        message={`Delete attendance policy for ${deleteModal.data?.program_code}?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteRecord('ATTENDANCE_POLICY', 'policy_id', deleteModal.data.policy_id);
          toast.success('Policy deleted');
        }}
      />
    </div>
  );
}
