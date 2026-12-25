import React, { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';

export default function FacultySectionsPage() {
  const { user } = useAuth();
  const { db, getSection, getProgram, getCourse, getStudent } = useData();

  const assignedSections = useMemo(() => {
    const offerings = db.COURSE_OFFERINGS.filter((o) => o.faculty_id === user?.linked_id);
    const bySec = new Map();

    offerings.forEach((off) => {
      const sec = getSection(off.section_id);
      if (!sec) return;
      const prog = getProgram(sec.program_id);
      const course = getCourse(off.course_id);
      const existing = bySec.get(sec.section_id) || {
        section: sec,
        program: prog,
        courses: [],
        students: db.STUDENTS.filter((s) => s.section_id === sec.section_id),
      };
      if (course) existing.courses.push(`${course.code} — ${course.name}`);
      bySec.set(sec.section_id, existing);
    });

    return Array.from(bySec.values());
  }, [db, user, getSection, getProgram, getCourse]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="My Sections"
        subtitle="Sections assigned to your course offerings and their enrolled student rosters."
      />

      {assignedSections.length === 0 ? (
        <Card>
          <p className="text-muted">No sections assigned to your faculty account.</p>
        </Card>
      ) : (
        assignedSections.map(({ section, program, courses, students }) => (
          <Card
            key={section.section_id}
            title={`${program?.code || ''} · Section ${section.name} (Batch ${section.batch_year})`}
            subtitle={`Assigned courses: ${courses.join(', ')}`}
            actions={<Badge variant="info">{students.length} students</Badge>}
            compact
          >
            <div className="table-scroll" style={{ margin: '-14px -20px' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Roll No</th>
                    <th>Admission No</th>
                    <th>Student Name</th>
                    <th>Semester</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((stu) => (
                    <tr key={stu.student_id}>
                      <td className="mono">#{stu.student_id}</td>
                      <td className="mono fw-600">{stu.roll_no}</td>
                      <td className="mono text-muted">{stu.admission_no}</td>
                      <td className="fw-600">{stu.name}</td>
                      <td className="tabular">Sem {stu.current_semester}</td>
                      <td><Badge status={stu.status} dot /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
