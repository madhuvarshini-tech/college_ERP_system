import React, { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import ProgressBar from '../../components/common/ProgressBar';
import { getStudentAttendanceSummary, getAttendanceTone } from '../../utils/attendance';

export default function FacultyStudentOverviewPage() {
  const { user } = useAuth();
  const { db, getSection, getProgram } = useData();

  const rows = useMemo(() => {
    const mySectionIds = new Set(
      db.COURSE_OFFERINGS.filter((o) => o.faculty_id === user?.linked_id).map((o) => o.section_id)
    );
    return db.STUDENTS.filter((s) => mySectionIds.has(s.section_id)).map((stu) => {
      const sec = getSection(stu.section_id);
      const prog = getProgram(stu.program_id);
      const summary = getStudentAttendanceSummary(db, stu.student_id);
      return {
        ...stu,
        section_label: sec ? `${prog?.code || ''} · Sec ${sec.name}` : '—',
        attended: summary.attended,
        total: summary.total,
        absent: summary.absent,
        percentage: summary.percentage,
        minRequired: summary.minRequired,
        isBelowPolicy: summary.isBelowPolicy,
      };
    });
  }, [db, user, getSection, getProgram]);

  const columns = [
    { key: 'roll_no', header: 'Roll No', sortable: true, render: (r) => <span className="mono fw-600">{r.roll_no}</span> },
    { key: 'name', header: 'Student Name', sortable: true, render: (r) => <span className="fw-600">{r.name}</span> },
    { key: 'section_label', header: 'Section', sortable: true },
    { key: 'attended', header: 'Attended / Total', render: (r) => <span className="tabular">{r.attended} / {r.total}</span> },
    { key: 'absent', header: 'Absent', sortable: true, render: (r) => <span className="tabular text-danger">{r.absent}</span> },
    {
      key: 'percentage',
      header: 'Attendance %',
      sortable: true,
      width: 170,
      render: (r) => <ProgressBar value={r.percentage} tone={getAttendanceTone(r.percentage, r.minRequired)} />,
    },
    {
      key: 'policy',
      header: 'Standing',
      render: (r) => <Badge variant={r.isBelowPolicy ? 'danger' : 'success'}>{r.isBelowPolicy ? 'Below Policy' : 'Eligible'}</Badge>,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Student Attendance Overview"
        subtitle="Attendance standing for students across your assigned sections."
      />
      <DataTable
        data={rows}
        columns={columns}
        rowKey="student_id"
        searchKeys={['name', 'roll_no', 'section_label']}
        searchPlaceholder="Search student or section..."
        defaultSortKey="roll_no"
      />
    </div>
  );
}
