import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';

export default function FacultyCoursesPage() {
  const { user } = useAuth();
  const { db, getCourse, getSection, getProgram, getAcademicYear } = useData();

  const rows = useMemo(() => {
    return db.COURSE_OFFERINGS.filter((o) => o.faculty_id === user?.linked_id).map((o) => {
      const c = getCourse(o.course_id);
      const s = getSection(o.section_id);
      const p = s ? getProgram(s.program_id) : null;
      const ay = getAcademicYear(o.academic_year_id);
      const enrolled = db.ENROLLMENTS.filter((e) => e.offering_id === o.offering_id && e.status === 'ENROLLED').length;
      const sessions = db.CLASS_SESSIONS.filter((cs) => cs.offering_id === o.offering_id).length;
      return {
        ...o,
        course_code: c?.code || '—',
        course_name: c?.name || '—',
        course_type: c?.type || 'THEORY',
        section_label: s ? `${p?.code || ''} · Sec ${s.name} (${s.batch_year})` : '—',
        ay_label: ay?.label || '—',
        enrolled,
        sessions,
      };
    });
  }, [db, user, getCourse, getSection, getProgram, getAcademicYear]);

  const columns = [
    { key: 'course_code', header: 'Code', sortable: true, render: (r) => <span className="mono fw-600">{r.course_code}</span> },
    { key: 'course_name', header: 'Course Name', sortable: true, render: (r) => <span className="fw-600">{r.course_name}</span> },
    { key: 'course_type', header: 'Type', sortable: true, render: (r) => <Badge status={r.course_type} /> },
    { key: 'section_label', header: 'Assigned Section', sortable: true },
    { key: 'ay_label', header: 'Academic Year', sortable: true },
    { key: 'semester', header: 'Semester', sortable: true, render: (r) => <span className="tabular">Sem {r.semester}</span> },
    { key: 'enrolled', header: 'Students', sortable: true, render: (r) => <Badge variant="info">{r.enrolled} enrolled</Badge> },
    {
      key: 'actions',
      header: 'Attendance',
      render: () => (
        <Link to="/faculty/attendance">
          <Button variant="secondary" size="sm">Open Attendance</Button>
        </Link>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="My Assigned Courses"
        subtitle="Courses, sections, and semester offerings assigned to you."
      />
      <DataTable
        data={rows}
        columns={columns}
        rowKey="offering_id"
        searchKeys={['course_code', 'course_name', 'section_label']}
        searchPlaceholder="Search assigned courses..."
      />
    </div>
  );
}
