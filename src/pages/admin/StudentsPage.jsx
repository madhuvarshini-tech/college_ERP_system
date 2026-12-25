import React, { useState, useMemo } from 'react';
import {
  Plus,
  PencilSimple,
  Trash,
  Eye,
  CheckCircle,
  XCircle,
  UserCircle,
  Users,
  FileText,
  ChartBar,
} from '@phosphor-icons/react';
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
import Tabs from '../../components/common/Tabs';
import ProgressBar from '../../components/common/ProgressBar';
import {
  STUDENT_STATUSES,
  DOC_TYPES,
  GUARDIAN_RELATIONS,
  PROGRAM_TITLES,
} from '../../data/schemaMeta';
import { getStudentAttendanceSummary, getAttendanceTone } from '../../utils/attendance';
import { isRequired, isValidPhone, validateFields } from '../../utils/validators';
import { getInitials } from '../../utils/formatters';

const EMPTY_FORM = {
  admission_no: '',
  roll_no: '',
  name: '',
  program_id: '',
  section_id: '',
  current_semester: 1,
  status: 'ACTIVE',
};

export default function StudentsPage() {
  const {
    db,
    getProgram,
    getSection,
    getDept,
    addRecord,
    updateRecord,
    deleteRecord,
    toggleDocumentVerified,
  } = useData();
  const { toast } = useToast();

  const [programFilter, setProgramFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [profileTab, setProfileTab] = useState('overview');

  const [guardianForm, setGuardianForm] = useState({ name: '', relation: 'Father', phone: '' });
  const [docForm, setDocForm] = useState({ doc_type: DOC_TYPES[0], verified: false });

  const editModal = useModal();
  const profileModal = useModal();
  const deleteModal = useModal();

  const enriched = useMemo(() => {
    return db.STUDENTS.filter((s) => {
      if (programFilter && String(s.program_id) !== programFilter) return false;
      if (statusFilter && s.status !== statusFilter) return false;
      return true;
    }).map((s) => {
      const prog = getProgram(s.program_id);
      const sec = getSection(s.section_id);
      const att = getStudentAttendanceSummary(db, s.student_id);
      const docCount = db.STUDENT_DOCUMENTS.filter((d) => d.student_id === s.student_id).length;
      const verifiedCount = db.STUDENT_DOCUMENTS.filter(
        (d) => d.student_id === s.student_id && d.verified
      ).length;
      return {
        ...s,
        program_code: prog?.code || '—',
        section_label: sec ? `${sec.name} (${sec.batch_year})` : '—',
        attendance_pct: att.percentage,
        min_required: att.minRequired,
        doc_summary: `${verifiedCount}/${docCount}`,
      };
    });
  }, [db, programFilter, statusFilter, getProgram, getSection]);

  const availableSections = useMemo(() => {
    if (!form.program_id) return db.SECTIONS;
    return db.SECTIONS.filter((sec) => String(sec.program_id) === String(form.program_id));
  }, [db.SECTIONS, form.program_id]);

  const openAdd = () => {
    setForm({
      ...EMPTY_FORM,
      program_id: db.PROGRAMS[0]?.program_id || '',
      section_id: db.SECTIONS[0]?.section_id || '',
    });
    setErrors({});
    editModal.open(null);
  };

  const openEdit = (student) => {
    setForm({
      admission_no: student.admission_no,
      roll_no: student.roll_no,
      name: student.name,
      program_id: student.program_id,
      section_id: student.section_id,
      current_semester: student.current_semester,
      status: student.status,
    });
    setErrors({});
    editModal.open(student);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateFields({
      admission_no: !isRequired(form.admission_no) ? 'Admission number is required.' : '',
      roll_no: !isRequired(form.roll_no) ? 'Roll number is required.' : '',
      name: !isRequired(form.name) ? 'Student name is required.' : '',
      program_id: !isRequired(form.program_id) ? 'Select a program.' : '',
      section_id: !isRequired(form.section_id) ? 'Select a section.' : '',
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      admission_no: form.admission_no.trim(),
      roll_no: form.roll_no.trim(),
      name: form.name.trim(),
      program_id: Number(form.program_id),
      section_id: Number(form.section_id),
      current_semester: Number(form.current_semester) || 1,
      status: form.status,
    };

    if (editModal.data) {
      updateRecord('STUDENTS', 'student_id', editModal.data.student_id, payload);
      toast.success('Student updated', `${payload.name} (${payload.roll_no}) saved.`);
    } else {
      addRecord('STUDENTS', 'student_id', payload);
      toast.success('Student added', `${payload.name} (${payload.roll_no}) enrolled.`);
    }
    editModal.close();
  };

  const handleAddGuardian = (e) => {
    e.preventDefault();
    if (!guardianForm.name.trim() || !isValidPhone(guardianForm.phone)) {
      toast.error('Invalid guardian details', 'Enter a guardian name and valid phone number.');
      return;
    }
    addRecord('GUARDIANS', 'guardian_id', {
      student_id: profileModal.data.student_id,
      name: guardianForm.name.trim(),
      relation: guardianForm.relation,
      phone: guardianForm.phone.trim(),
    });
    setGuardianForm({ name: '', relation: 'Father', phone: '' });
    toast.success('Guardian added', 'Guardian record linked to student.');
  };

  const handleAddDocument = (e) => {
    e.preventDefault();
    addRecord('STUDENT_DOCUMENTS', 'doc_id', {
      student_id: profileModal.data.student_id,
      doc_type: docForm.doc_type,
      verified: docForm.verified,
    });
    toast.success('Document added', `${docForm.doc_type} recorded.`);
  };

  const activeProfile = profileModal.data
    ? db.STUDENTS.find((s) => s.student_id === profileModal.data.student_id)
    : null;
  const profileGuardians = activeProfile
    ? db.GUARDIANS.filter((g) => g.student_id === activeProfile.student_id)
    : [];
  const profileDocs = activeProfile
    ? db.STUDENT_DOCUMENTS.filter((d) => d.student_id === activeProfile.student_id)
    : [];
  const profileAttendance = activeProfile
    ? getStudentAttendanceSummary(db, activeProfile.student_id)
    : null;

  const columns = [
    {
      key: 'name',
      header: 'Student',
      sortable: true,
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="avatar royal">{getInitials(row.name)}</span>
          <div>
            <div className="fw-600">{row.name}</div>
            <div className="mono text-muted" style={{ fontSize: 11.5 }}>{row.admission_no}</div>
          </div>
        </div>
      ),
    },
    { key: 'roll_no', header: 'Roll No', sortable: true, render: (r) => <span className="mono fw-600">{r.roll_no}</span> },
    { key: 'program_code', header: 'Program', sortable: true, render: (r) => <Badge variant="navy">{r.program_code}</Badge> },
    { key: 'section_label', header: 'Section', sortable: true },
    { key: 'current_semester', header: 'Sem', sortable: true, render: (r) => <span className="tabular">Sem {r.current_semester}</span> },
    {
      key: 'attendance_pct',
      header: 'Attendance',
      sortable: true,
      width: 150,
      render: (r) => <ProgressBar value={r.attendance_pct} tone={getAttendanceTone(r.attendance_pct, r.min_required)} />,
    },
    { key: 'doc_summary', header: 'Verified Docs', render: (r) => <span className="mono">{r.doc_summary}</span> },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <Badge status={r.status} dot /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            icon={Eye}
            aria-label={`View profile for ${r.name}`}
            onClick={() => {
              setProfileTab('overview');
              profileModal.open(r);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            icon={PencilSimple}
            aria-label={`Edit ${r.name}`}
            onClick={() => openEdit(r)}
          />
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            icon={Trash}
            aria-label={`Delete ${r.name}`}
            onClick={() => deleteModal.open(r)}
          />
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Student Management"
        subtitle="Manage STUDENTS, GUARDIANS, and STUDENT_DOCUMENTS records with program and section assignments."
        actions={
          <Button variant="primary" icon={Plus} onClick={openAdd}>
            Add Student
          </Button>
        }
      />

      <DataTable
        data={enriched}
        columns={columns}
        rowKey="student_id"
        searchKeys={['name', 'admission_no', 'roll_no', 'program_code']}
        searchPlaceholder="Search by name, roll no, or admission no..."
        defaultSortKey="roll_no"
        filters={[
          {
            key: 'program',
            label: 'All Programs',
            value: programFilter,
            onChange: setProgramFilter,
            options: db.PROGRAMS.map((p) => ({ value: String(p.program_id), label: p.code })),
          },
          {
            key: 'status',
            label: 'All Statuses',
            value: statusFilter,
            onChange: setStatusFilter,
            options: STUDENT_STATUSES,
          },
        ]}
      />

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title={editModal.data ? 'Edit Student Record' : 'Add New Student'}
        subtitle="Fields map directly to the STUDENTS ER entity."
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="student-form">
              {editModal.data ? 'Save Changes' : 'Create Student'}
            </Button>
          </>
        }
      >
        <form id="student-form" onSubmit={handleSave} className="form-grid">
          <FormField
            label="Full Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Rohan Kulkarni"
            required
            span2
            error={errors.name}
          />
          <FormField
            label="Admission Number"
            name="admission_no"
            value={form.admission_no}
            onChange={(e) => setForm({ ...form, admission_no: e.target.value })}
            placeholder="ADM2026001"
            required
            error={errors.admission_no}
          />
          <FormField
            label="Roll Number"
            name="roll_no"
            value={form.roll_no}
            onChange={(e) => setForm({ ...form, roll_no: e.target.value })}
            placeholder="26CSE001"
            required
            error={errors.roll_no}
          />
          <FormField
            label="Program"
            name="program_id"
            type="select"
            value={form.program_id}
            onChange={(e) => {
              const pid = e.target.value;
              const firstSec = db.SECTIONS.find((s) => String(s.program_id) === String(pid));
              setForm({
                ...form,
                program_id: pid,
                section_id: firstSec ? firstSec.section_id : '',
              });
            }}
            options={db.PROGRAMS.map((p) => ({
              value: p.program_id,
              label: `${p.code} — ${PROGRAM_TITLES[p.code] || p.code}`,
            }))}
            placeholder="Select program"
            required
            error={errors.program_id}
          />
          <FormField
            label="Section"
            name="section_id"
            type="select"
            value={form.section_id}
            onChange={(e) => setForm({ ...form, section_id: e.target.value })}
            options={availableSections.map((s) => ({
              value: s.section_id,
              label: `Section ${s.name} (Batch ${s.batch_year})`,
            }))}
            placeholder="Select section"
            required
            error={errors.section_id}
          />
          <FormField
            label="Current Semester"
            name="current_semester"
            type="number"
            min={1}
            max={10}
            value={form.current_semester}
            onChange={(e) => setForm({ ...form, current_semester: e.target.value })}
            required
          />
          <FormField
            label="Status"
            name="status"
            type="select"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={STUDENT_STATUSES}
            required
          />
        </form>
      </Modal>

      {/* Student Profile Modal (Guardians, Documents, Attendance) */}
      <Modal
        isOpen={profileModal.isOpen && Boolean(activeProfile)}
        onClose={profileModal.close}
        title={activeProfile?.name || 'Student Profile'}
        subtitle={
          activeProfile
            ? `${activeProfile.roll_no} · ${activeProfile.admission_no}`
            : ''
        }
        size="lg"
        footer={
          <Button variant="secondary" onClick={profileModal.close}>Close</Button>
        }
      >
        {activeProfile && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <Tabs
              activeTab={profileTab}
              onChange={setProfileTab}
              tabs={[
                { id: 'overview', label: 'Overview', icon: UserCircle },
                { id: 'guardians', label: 'Guardians', icon: Users, count: profileGuardians.length },
                { id: 'documents', label: 'Documents', icon: FileText, count: profileDocs.length },
                { id: 'attendance', label: 'Attendance', icon: ChartBar },
              ]}
            />

            {profileTab === 'overview' && (() => {
              const prog = getProgram(activeProfile.program_id);
              const sec = getSection(activeProfile.section_id);
              const dept = prog ? getDept(prog.department_id) : null;
              return (
                <div className="detail-grid cols-3">
                  <div className="detail-item">
                    <span className="detail-label">Student ID</span>
                    <span className="detail-value mono">#{activeProfile.student_id}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Admission No</span>
                    <span className="detail-value mono">{activeProfile.admission_no}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Roll No</span>
                    <span className="detail-value mono">{activeProfile.roll_no}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Department</span>
                    <span className="detail-value">{dept?.name || '—'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Program</span>
                    <span className="detail-value">{prog?.code || '—'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Section / Batch</span>
                    <span className="detail-value">
                      {sec ? `Section ${sec.name} (${sec.batch_year})` : '—'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Current Semester</span>
                    <span className="detail-value">Semester {activeProfile.current_semester}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Status</span>
                    <span><Badge status={activeProfile.status} dot /></span>
                  </div>
                </div>
              );
            })()}

            {profileTab === 'guardians' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Relation</th>
                        <th>Phone</th>
                        <th style={{ width: 60 }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {profileGuardians.length === 0 ? (
                        <tr><td colSpan={4} className="text-muted">No guardian records added yet.</td></tr>
                      ) : (
                        profileGuardians.map((g) => (
                          <tr key={g.guardian_id}>
                            <td className="fw-600">{g.name}</td>
                            <td>{g.relation}</td>
                            <td className="mono">{g.phone}</td>
                            <td>
                              <Button
                                variant="ghost"
                                size="sm"
                                iconOnly
                                icon={Trash}
                                aria-label="Remove guardian"
                                onClick={() => {
                                  deleteRecord('GUARDIANS', 'guardian_id', g.guardian_id);
                                  toast.info('Guardian removed');
                                }}
                              />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <form onSubmit={handleAddGuardian} className="form-grid cols-3" style={{ paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                  <FormField
                    label="Guardian Name"
                    name="g_name"
                    value={guardianForm.name}
                    onChange={(e) => setGuardianForm({ ...guardianForm, name: e.target.value })}
                    placeholder="Full name"
                    required
                  />
                  <FormField
                    label="Relation"
                    name="g_relation"
                    type="select"
                    value={guardianForm.relation}
                    onChange={(e) => setGuardianForm({ ...guardianForm, relation: e.target.value })}
                    options={GUARDIAN_RELATIONS}
                  />
                  <FormField
                    label="Phone"
                    name="g_phone"
                    value={guardianForm.phone}
                    onChange={(e) => setGuardianForm({ ...guardianForm, phone: e.target.value })}
                    placeholder="+91 98450 00000"
                    required
                  />
                  <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
                    <Button type="submit" variant="primary" size="sm" icon={Plus}>
                      Add Guardian
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {profileTab === 'documents' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Doc ID</th>
                        <th>Document Type</th>
                        <th>Verification Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profileDocs.length === 0 ? (
                        <tr><td colSpan={4} className="text-muted">No documents uploaded yet.</td></tr>
                      ) : (
                        profileDocs.map((doc) => (
                          <tr key={doc.doc_id}>
                            <td className="mono">#{doc.doc_id}</td>
                            <td className="fw-600">{doc.doc_type}</td>
                            <td>
                              <Badge status={doc.verified ? 'VERIFIED' : 'UNVERIFIED'} dot />
                            </td>
                            <td>
                              <div className="row-actions">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  icon={doc.verified ? XCircle : CheckCircle}
                                  onClick={() => {
                                    toggleDocumentVerified(doc.doc_id);
                                    toast.success(
                                      doc.verified ? 'Marked unverified' : 'Document verified',
                                      doc.doc_type
                                    );
                                  }}
                                >
                                  {doc.verified ? 'Unverify' : 'Verify'}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  iconOnly
                                  icon={Trash}
                                  aria-label="Delete document"
                                  onClick={() => {
                                    deleteRecord('STUDENT_DOCUMENTS', 'doc_id', doc.doc_id);
                                    toast.info('Document removed');
                                  }}
                                />
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <form onSubmit={handleAddDocument} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end', paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField
                      label="Add Document Type"
                      name="doc_type"
                      type="select"
                      value={docForm.doc_type}
                      onChange={(e) => setDocForm({ ...docForm, doc_type: e.target.value })}
                      options={DOC_TYPES}
                    />
                  </div>
                  <label className="checkbox-label" style={{ height: 38 }}>
                    <input
                      type="checkbox"
                      checked={docForm.verified}
                      onChange={(e) => setDocForm({ ...docForm, verified: e.target.checked })}
                    />
                    <span>Pre-verified</span>
                  </label>
                  <Button type="submit" variant="primary" size="sm" icon={Plus} style={{ height: 38 }}>
                    Add Document
                  </Button>
                </form>
              </div>
            )}

            {profileTab === 'attendance' && profileAttendance && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="detail-grid cols-3">
                  <div className="detail-item">
                    <span className="detail-label">Attendance Rate</span>
                    <span className="detail-value fw-700" style={{ fontSize: 22 }}>
                      {profileAttendance.percentage}%
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Policy Minimum</span>
                    <span className="detail-value">{profileAttendance.minRequired}%</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Total Sessions</span>
                    <span className="detail-value">{profileAttendance.total}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Present</span>
                    <span className="detail-value text-success">{profileAttendance.present}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Late / Excused</span>
                    <span className="detail-value text-warning">
                      {profileAttendance.late + profileAttendance.excused}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Absent</span>
                    <span className="detail-value text-danger">{profileAttendance.absent}</span>
                  </div>
                </div>
                <ProgressBar
                  value={profileAttendance.percentage}
                  tone={getAttendanceTone(profileAttendance.percentage, profileAttendance.minRequired)}
                />
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Delete Student Record"
        message={`Are you sure you want to remove ${deleteModal.data?.name || 'this student'} (${deleteModal.data?.roll_no || ''})?`}
        confirmLabel="Delete Student"
        onConfirm={() => {
          deleteRecord('STUDENTS', 'student_id', deleteModal.data.student_id);
          toast.success('Student deleted', `${deleteModal.data.name} removed.`);
        }}
      />
    </div>
  );
}
