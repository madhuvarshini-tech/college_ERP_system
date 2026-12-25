import React, { useState, useMemo } from 'react';
import { Plus, PencilSimple, Trash, Eye } from '@phosphor-icons/react';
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
import { getInitials } from '../../utils/formatters';

export default function FacultyPage() {
  const { db, getDept, getCourse, getSection, addRecord, updateRecord, deleteRecord } = useData();
  const { toast } = useToast();

  const [deptFilter, setDeptFilter] = useState('');
  const [form, setForm] = useState({ employee_no: '', name: '', department_id: '' });
  const [errors, setErrors] = useState({});

  const editModal = useModal();
  const viewModal = useModal();
  const deleteModal = useModal();

  const enriched = useMemo(() => {
    return db.FACULTY.filter((f) => !deptFilter || String(f.department_id) === deptFilter).map((f) => {
      const dept = getDept(f.department_id);
      const offerings = db.COURSE_OFFERINGS.filter((o) => o.faculty_id === f.faculty_id);
      return {
        ...f,
        department_name: dept ? `${dept.code} — ${dept.name}` : '—',
        department_code: dept?.code || '—',
        offering_count: offerings.length,
      };
    });
  }, [db, deptFilter, getDept]);

  const openAdd = () => {
    setForm({ employee_no: '', name: '', department_id: db.DEPARTMENTS[0]?.department_id || '' });
    setErrors({});
    editModal.open(null);
  };

  const openEdit = (fac) => {
    setForm({
      employee_no: fac.employee_no,
      name: fac.name,
      department_id: fac.department_id,
    });
    setErrors({});
    editModal.open(fac);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateFields({
      employee_no: !isRequired(form.employee_no) ? 'Employee number is required.' : '',
      name: !isRequired(form.name) ? 'Faculty name is required.' : '',
      department_id: !isRequired(form.department_id) ? 'Select a department.' : '',
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      employee_no: form.employee_no.trim(),
      name: form.name.trim(),
      department_id: Number(form.department_id),
    };

    if (editModal.data) {
      updateRecord('FACULTY', 'faculty_id', editModal.data.faculty_id, payload);
      toast.success('Faculty updated', payload.name);
    } else {
      addRecord('FACULTY', 'faculty_id', payload);
      toast.success('Faculty added', payload.name);
    }
    editModal.close();
  };

  const columns = [
    {
      key: 'name',
      header: 'Faculty Member',
      sortable: true,
      render: (r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="avatar">{getInitials(r.name)}</span>
          <span className="fw-600">{r.name}</span>
        </div>
      ),
    },
    { key: 'employee_no', header: 'Employee No', sortable: true, render: (r) => <span className="mono">{r.employee_no}</span> },
    { key: 'department_name', header: 'Department', sortable: true },
    {
      key: 'offering_count',
      header: 'Assigned Courses',
      sortable: true,
      render: (r) => <Badge variant="info">{r.offering_count} offerings</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button variant="ghost" size="sm" iconOnly icon={Eye} aria-label="View profile" onClick={() => viewModal.open(r)} />
          <Button variant="ghost" size="sm" iconOnly icon={PencilSimple} aria-label="Edit faculty" onClick={() => openEdit(r)} />
          <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Delete faculty" onClick={() => deleteModal.open(r)} />
        </div>
      ),
    },
  ];

  const viewedOfferings = viewModal.data
    ? db.COURSE_OFFERINGS.filter((o) => o.faculty_id === viewModal.data.faculty_id)
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Faculty Management"
        subtitle="Maintain FACULTY records, employee numbers, and department assignments."
        actions={
          <Button variant="primary" icon={Plus} onClick={openAdd}>Add Faculty</Button>
        }
      />

      <DataTable
        data={enriched}
        columns={columns}
        rowKey="faculty_id"
        searchKeys={['name', 'employee_no', 'department_name']}
        searchPlaceholder="Search by name or employee no..."
        defaultSortKey="employee_no"
        filters={[
          {
            key: 'dept',
            label: 'All Departments',
            value: deptFilter,
            onChange: setDeptFilter,
            options: db.DEPARTMENTS.map((d) => ({ value: String(d.department_id), label: `${d.code} — ${d.name}` })),
          },
        ]}
      />

      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title={editModal.data ? 'Edit Faculty Member' : 'Add Faculty Member'}
        subtitle="Fields map directly to the FACULTY ER entity."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="faculty-form">Save</Button>
          </>
        }
      >
        <form id="faculty-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField
            label="Full Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Dr. / Prof. Full Name"
            required
            error={errors.name}
          />
          <FormField
            label="Employee Number"
            name="employee_no"
            value={form.employee_no}
            onChange={(e) => setForm({ ...form, employee_no: e.target.value })}
            placeholder="EMP-CSE-112"
            required
            error={errors.employee_no}
          />
          <FormField
            label="Department"
            name="department_id"
            type="select"
            value={form.department_id}
            onChange={(e) => setForm({ ...form, department_id: e.target.value })}
            options={db.DEPARTMENTS.map((d) => ({ value: d.department_id, label: `${d.code} — ${d.name}` }))}
            placeholder="Select department"
            required
            error={errors.department_id}
          />
        </form>
      </Modal>

      <Modal
        isOpen={viewModal.isOpen && Boolean(viewModal.data)}
        onClose={viewModal.close}
        title={viewModal.data?.name || 'Faculty Profile'}
        subtitle={viewModal.data?.employee_no}
        footer={<Button variant="secondary" onClick={viewModal.close}>Close</Button>}
      >
        {viewModal.data && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">Faculty ID</span>
                <span className="detail-value mono">#{viewModal.data.faculty_id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Department</span>
                <span className="detail-value">{viewModal.data.department_name}</span>
              </div>
            </div>
            <div>
              <h3 style={{ fontSize: 13.5, marginBottom: 8 }}>Assigned Course Offerings</h3>
              {viewedOfferings.length === 0 ? (
                <p className="text-muted">No course offerings assigned yet.</p>
              ) : (
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr><th>Course</th><th>Section</th><th>Semester</th></tr>
                    </thead>
                    <tbody>
                      {viewedOfferings.map((o) => {
                        const c = getCourse(o.course_id);
                        const s = getSection(o.section_id);
                        return (
                          <tr key={o.offering_id}>
                            <td>
                              <span className="mono fw-600">{c?.code}</span> — {c?.name}
                            </td>
                            <td>Section {s?.name} ({s?.batch_year})</td>
                            <td>Sem {o.semester}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Faculty Member"
        message={`Remove ${deleteModal.data?.name} (${deleteModal.data?.employee_no}) from the institution records?`}
        confirmLabel="Delete"
        onConfirm={() => {
          deleteRecord('FACULTY', 'faculty_id', deleteModal.data.faculty_id);
          toast.success('Faculty removed');
        }}
      />
    </div>
  );
}
