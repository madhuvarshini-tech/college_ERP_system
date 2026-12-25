import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import { getInitials } from '../../utils/formatters';

export default function FacultyProfilePage() {
  const { user } = useAuth();
  const { db, getFaculty, getDept, getCourse, getSection } = useData();
  const faculty = getFaculty(user?.linked_id);
  const dept = faculty ? getDept(faculty.department_id) : null;
  const offerings = db.COURSE_OFFERINGS.filter((o) => o.faculty_id === user?.linked_id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader title="My Profile" subtitle="Faculty record and department assignment." />

      <div className="profile-banner">
        <div className="profile-banner-left">
          <span className="avatar lg royal">{getInitials(faculty?.name || user?.display_name)}</span>
          <div>
            <div className="profile-banner-name">{faculty?.name || user?.display_name}</div>
            <div className="profile-banner-meta">
              <Badge variant="navy">{faculty?.employee_no || '—'}</Badge>
              <span>{dept?.name || user?.department_label}</span>
            </div>
          </div>
        </div>
        <Badge variant="success" dot>Active Faculty</Badge>
      </div>

      <div className="dashboard-grid-equal">
        <Card title="Faculty Details">
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Faculty ID</span>
              <span className="detail-value mono">#{faculty?.faculty_id}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Employee No</span>
              <span className="detail-value mono">{faculty?.employee_no}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Email</span>
              <span className="detail-value">{user?.email}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Designation</span>
              <span className="detail-value">{user?.title}</span>
            </div>
          </div>
        </Card>

        <Card title="Department Information">
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Department Code</span>
              <span className="detail-value mono">{dept?.code || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Department Name</span>
              <span className="detail-value">{dept?.name || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Assigned Offerings</span>
              <span className="detail-value">{offerings.length} course(s)</span>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Active Teaching Assignments" compact>
        <div className="table-scroll" style={{ margin: '-14px -20px' }}>
          <table className="data-table">
            <thead>
              <tr><th>Course Code</th><th>Course Name</th><th>Section</th><th>Semester</th></tr>
            </thead>
            <tbody>
              {offerings.map((o) => {
                const c = getCourse(o.course_id);
                const s = getSection(o.section_id);
                return (
                  <tr key={o.offering_id}>
                    <td className="mono fw-600">{c?.code}</td>
                    <td>{c?.name}</td>
                    <td>Section {s?.name} ({s?.batch_year})</td>
                    <td>Sem {o.semester}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
