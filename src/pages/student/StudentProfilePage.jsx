import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import { PROGRAM_TITLES } from '../../data/schemaMeta';
import { getInitials } from '../../utils/formatters';

export default function StudentProfilePage() {
  const { user } = useAuth();
  const { db, getStudent, getProgram, getSection, getDept } = useData();
  const student = getStudent(user?.linked_id);
  const program = student ? getProgram(student.program_id) : null;
  const section = student ? getSection(student.section_id) : null;
  const dept = program ? getDept(program.department_id) : null;
  const guardians = db.GUARDIANS.filter((g) => g.student_id === user?.linked_id);
  const documents = db.STUDENT_DOCUMENTS.filter((d) => d.student_id === user?.linked_id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="My Profile"
        subtitle="Personal admission details, guardian records, and submitted document verification status."
      />

      <div className="profile-banner">
        <div className="profile-banner-left">
          <span className="avatar lg royal">{getInitials(student?.name || user?.display_name)}</span>
          <div>
            <div className="profile-banner-name">{student?.name}</div>
            <div className="profile-banner-meta">
              <Badge variant="navy">{student?.roll_no}</Badge>
              <span className="mono">{student?.admission_no}</span>
              <span>·</span>
              <span>{dept?.name}</span>
            </div>
          </div>
        </div>
        <Badge status={student?.status || 'ACTIVE'} dot />
      </div>

      <Card title="Personal & Admission Details">
        <div className="detail-grid cols-3">
          <div className="detail-item">
            <span className="detail-label">Student ID</span>
            <span className="detail-value mono">#{student?.student_id}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Admission Number</span>
            <span className="detail-value mono">{student?.admission_no}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Roll Number</span>
            <span className="detail-value mono">{student?.roll_no}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Email</span>
            <span className="detail-value">{user?.email}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Program</span>
            <span className="detail-value">{program ? `${program.code} — ${PROGRAM_TITLES[program.code] || ''}` : '—'}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Section &amp; Batch</span>
            <span className="detail-value">Section {section?.name} (Batch {section?.batch_year})</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Current Semester</span>
            <span className="detail-value">Semester {student?.current_semester}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Status</span>
            <span><Badge status={student?.status} dot /></span>
          </div>
        </div>
      </Card>

      <div className="dashboard-grid-equal">
        <Card title="Guardian Information" subtitle="Records from GUARDIANS" compact>
          {guardians.length === 0 ? (
            <p className="text-muted">No guardian records on file.</p>
          ) : (
            <div className="table-scroll" style={{ margin: '-14px -20px' }}>
              <table className="data-table">
                <thead>
                  <tr><th>Name</th><th>Relation</th><th>Phone</th></tr>
                </thead>
                <tbody>
                  {guardians.map((g) => (
                    <tr key={g.guardian_id}>
                      <td className="fw-600">{g.name}</td>
                      <td>{g.relation}</td>
                      <td className="mono">{g.phone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Student Documents" subtitle="Verification status from STUDENT_DOCUMENTS" compact>
          {documents.length === 0 ? (
            <p className="text-muted">No documents on file.</p>
          ) : (
            <div className="table-scroll" style={{ margin: '-14px -20px' }}>
              <table className="data-table">
                <thead>
                  <tr><th>Doc ID</th><th>Document Type</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {documents.map((d) => (
                    <tr key={d.doc_id}>
                      <td className="mono">#{d.doc_id}</td>
                      <td className="fw-600">{d.doc_type}</td>
                      <td><Badge status={d.verified ? 'VERIFIED' : 'UNVERIFIED'} dot /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
