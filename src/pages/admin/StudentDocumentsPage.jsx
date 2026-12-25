import React, { useState, useMemo } from 'react';
import { Plus, CheckCircle, XCircle, Trash } from '@phosphor-icons/react';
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
import { DOC_TYPES } from '../../data/schemaMeta';

export default function StudentDocumentsPage() {
  const { db, getStudent, addRecord, deleteRecord, toggleDocumentVerified } = useData();
  const { toast } = useToast();
  const [verifiedFilter, setVerifiedFilter] = useState('');
  const [form, setForm] = useState({ student_id: '', doc_type: DOC_TYPES[0], verified: false });
  const addModal = useModal();
  const deleteModal = useModal();

  const rows = useMemo(() => {
    return db.STUDENT_DOCUMENTS.map((d) => {
      const stu = getStudent(d.student_id);
      return {
        ...d,
        student_name: stu?.name || '—',
        roll_no: stu?.roll_no || '—',
        status_label: d.verified ? 'VERIFIED' : 'UNVERIFIED',
      };
    }).filter((r) => {
      if (verifiedFilter === 'VERIFIED') return r.verified;
      if (verifiedFilter === 'UNVERIFIED') return !r.verified;
      return true;
    });
  }, [db.STUDENT_DOCUMENTS, verifiedFilter, getStudent]);

  const handleAdd = (e) => {
    e.preventDefault();
    addRecord('STUDENT_DOCUMENTS', 'doc_id', {
      student_id: Number(form.student_id),
      doc_type: form.doc_type,
      verified: form.verified,
    });
    toast.success('Document added');
    addModal.close();
  };

  const columns = [
    { key: 'doc_id', header: 'Doc ID', sortable: true, render: (r) => <span className="mono">#{r.doc_id}</span> },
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
    { key: 'doc_type', header: 'Document Type', sortable: true, render: (r) => <span className="fw-600">{r.doc_type}</span> },
    { key: 'status_label', header: 'Verification', sortable: true, render: (r) => <Badge status={r.status_label} dot /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button
            variant="secondary"
            size="sm"
            icon={r.verified ? XCircle : CheckCircle}
            onClick={() => {
              toggleDocumentVerified(r.doc_id);
              toast.success(r.verified ? 'Marked unverified' : 'Document verified');
            }}
          >
            {r.verified ? 'Unverify' : 'Verify'}
          </Button>
          <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Delete document" onClick={() => deleteModal.open(r)} />
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Student Documents"
        subtitle="Manage and verify STUDENT_DOCUMENTS records across enrolled students."
        actions={
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => {
              setForm({ student_id: db.STUDENTS[0]?.student_id || '', doc_type: DOC_TYPES[0], verified: false });
              addModal.open(null);
            }}
          >
            Add Document
          </Button>
        }
      />

      <DataTable
        data={rows}
        columns={columns}
        rowKey="doc_id"
        searchKeys={['student_name', 'roll_no', 'doc_type']}
        searchPlaceholder="Search student or document type..."
        filters={[
          { key: 'verified', label: 'All Verification States', value: verifiedFilter, onChange: setVerifiedFilter, options: ['VERIFIED', 'UNVERIFIED'] },
        ]}
      />

      <Modal
        isOpen={addModal.isOpen}
        onClose={addModal.close}
        title="Add Student Document"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={addModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="doc-add-form">Save</Button>
          </>
        }
      >
        <form id="doc-add-form" onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
            label="Document Type"
            name="doc_type"
            type="select"
            value={form.doc_type}
            onChange={(e) => setForm({ ...form, doc_type: e.target.value })}
            options={DOC_TYPES}
          />
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={form.verified}
              onChange={(e) => setForm({ ...form, verified: e.target.checked })}
            />
            <span>Mark as verified</span>
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Document"
        message={`Remove ${deleteModal.data?.doc_type} for ${deleteModal.data?.student_name}?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteRecord('STUDENT_DOCUMENTS', 'doc_id', deleteModal.data.doc_id);
          toast.success('Document removed');
        }}
      />
    </div>
  );
}
