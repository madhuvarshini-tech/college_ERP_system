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
import { GUARDIAN_RELATIONS } from '../../data/schemaMeta';
import { isRequired, isValidPhone, validateFields } from '../../utils/validators';

export default function GuardiansPage() {
  const { db, getStudent, addRecord, updateRecord, deleteRecord } = useData();
  const { toast } = useToast();
  const [form, setForm] = useState({ student_id: '', name: '', relation: 'Father', phone: '' });
  const [errors, setErrors] = useState({});
  const editModal = useModal();
  const deleteModal = useModal();

  const rows = useMemo(
    () =>
      db.GUARDIANS.map((g) => {
        const stu = getStudent(g.student_id);
        return {
          ...g,
          student_name: stu?.name || '—',
          roll_no: stu?.roll_no || '—',
        };
      }),
    [db.GUARDIANS, getStudent]
  );

  const openAdd = () => {
    setForm({ student_id: db.STUDENTS[0]?.student_id || '', name: '', relation: 'Father', phone: '' });
    setErrors({});
    editModal.open(null);
  };

  const openEdit = (row) => {
    setForm({ student_id: row.student_id, name: row.name, relation: row.relation, phone: row.phone });
    setErrors({});
    editModal.open(row);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateFields({
      student_id: !isRequired(form.student_id) ? 'Select a student.' : '',
      name: !isRequired(form.name) ? 'Guardian name is required.' : '',
      phone: !isValidPhone(form.phone) ? 'Enter a valid phone number.' : '',
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      student_id: Number(form.student_id),
      name: form.name.trim(),
      relation: form.relation,
      phone: form.phone.trim(),
    };
    if (editModal.data) {
      updateRecord('GUARDIANS', 'guardian_id', editModal.data.guardian_id, payload);
      toast.success('Guardian updated');
    } else {
      addRecord('GUARDIANS', 'guardian_id', payload);
      toast.success('Guardian added');
    }
    editModal.close();
  };

  const columns = [
    { key: 'guardian_id', header: 'ID', sortable: true, render: (r) => <span className="mono">#{r.guardian_id}</span> },
    { key: 'name', header: 'Guardian Name', sortable: true, render: (r) => <span className="fw-600">{r.name}</span> },
    { key: 'relation', header: 'Relation', sortable: true, render: (r) => <Badge variant="navy">{r.relation}</Badge> },
    { key: 'phone', header: 'Phone', render: (r) => <span className="mono">{r.phone}</span> },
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
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button variant="ghost" size="sm" iconOnly icon={PencilSimple} aria-label="Edit guardian" onClick={() => openEdit(r)} />
          <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Delete guardian" onClick={() => deleteModal.open(r)} />
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Guardian Management"
        subtitle="Manage GUARDIANS records linked to STUDENTS."
        actions={<Button variant="primary" icon={Plus} onClick={openAdd}>Add Guardian</Button>}
      />
      <DataTable
        data={rows}
        columns={columns}
        rowKey="guardian_id"
        searchKeys={['name', 'relation', 'phone', 'student_name', 'roll_no']}
        searchPlaceholder="Search guardians or students..."
      />
      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title={editModal.data ? 'Edit Guardian' : 'Add Guardian'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="guard-form">Save</Button>
          </>
        }
      >
        <form id="guard-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField
            label="Student"
            name="student_id"
            type="select"
            value={form.student_id}
            onChange={(e) => setForm({ ...form, student_id: e.target.value })}
            options={db.STUDENTS.map((s) => ({ value: s.student_id, label: `${s.roll_no} — ${s.name}` }))}
            required
            error={errors.student_id}
          />
          <FormField
            label="Guardian Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            error={errors.name}
          />
          <FormField
            label="Relation"
            name="relation"
            type="select"
            value={form.relation}
            onChange={(e) => setForm({ ...form, relation: e.target.value })}
            options={GUARDIAN_RELATIONS}
          />
          <FormField
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98450 00000"
            required
            error={errors.phone}
          />
        </form>
      </Modal>
      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Guardian"
        message={`Remove guardian ${deleteModal.data?.name}?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteRecord('GUARDIANS', 'guardian_id', deleteModal.data.guardian_id);
          toast.success('Guardian removed');
        }}
      />
    </div>
  );
}
