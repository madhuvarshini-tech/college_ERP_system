import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useModal } from '../../hooks/useModal';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import ProgressBar from '../../components/common/ProgressBar';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { STUDENT_ACADEMIC_DATA } from '../../data/studentAcademicsData';
import { getCourseAttendanceBreakdown, getAttendanceTone } from '../../utils/attendance';

export default function StudentCoursesPage() {
  const { user } = useAuth();
  const { db, getOffering, getSection, getAcademicYear } = useData();
  const detailModal = useModal();
  const [typeFilter, setTypeFilter] = useState('');

  const metaMap = STUDENT_ACADEMIC_DATA[user?.linked_id]?.currentOfferingsMeta || {};

  const courses = useMemo(() => {
    return getCourseAttendanceBreakdown(db, user?.linked_id)
      .map((c) => {
        const off = getOffering(c.offering_id);
        const sec = off ? getSection(off.section_id) : null;
        const ay = off ? getAcademicYear(off.academic_year_id) : null;
        return {
          ...c,
          credits: metaMap[c.offering_id]?.credits ?? 3,
          section_name: sec ? `Section ${sec.name}` : '—',
          academic_year: ay?.label || '2026–2027',
        };
      })
      .filter((c) => !typeFilter || c.course_type === typeFilter);
  }, [db, user, metaMap, typeFilter, getOffering, getSection, getAcademicYear]);

  const columns = [
    { key: 'course_code', header: 'Code', sortable: true, render: (r) => <span className="mono fw-600">{r.course_code}</span> },
    { key: 'course_name', header: 'Course Name', sortable: true, render: (r) => <span className="fw-600">{r.course_name}</span> },
    { key: 'course_type', header: 'Type', sortable: true, render: (r) => <Badge status={r.course_type} /> },
    { key: 'credits', header: 'Credits', sortable: true, render: (r) => <span className="tabular">{r.credits}</span> },
    { key: 'faculty_name', header: 'Faculty Member', sortable: true },
    {
      key: 'percentage',
      header: 'Attendance',
      sortable: true,
      width: 160,
      render: (r) => <ProgressBar value={r.percentage} tone={getAttendanceTone(r.percentage, r.minRequired)} />,
    },
    {
      key: 'actions',
      header: 'Details',
      render: (r) => (
        <Button variant="secondary" size="sm" icon={Eye} onClick={() => detailModal.open(r)}>
          View
        </Button>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="My Courses"
        subtitle="Enrolled subjects, assigned faculty, credits, and course-level attendance standing."
        actions={
          <Link to="/student/timetable">
            <Button variant="secondary" size="sm">View Timetable</Button>
          </Link>
        }
      />
      <DataTable
        data={courses}
        columns={columns}
        rowKey="offering_id"
        searchKeys={['course_code', 'course_name', 'faculty_name']}
        searchPlaceholder="Search enrolled courses..."
        filters={[
          { key: 'type', label: 'All Types', value: typeFilter, onChange: setTypeFilter, options: ['THEORY', 'LAB', 'ELECTIVE'] },
        ]}
      />

      <Modal
        isOpen={detailModal.isOpen && Boolean(detailModal.data)}
        onClose={detailModal.close}
        title={detailModal.data ? `${detailModal.data.course_code} — ${detailModal.data.course_name}` : 'Course Details'}
        subtitle="Read-only course offering & attendance details"
        footer={<Button variant="secondary" onClick={detailModal.close}>Close</Button>}
      >
        {detailModal.data && (
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Course Code</span>
              <span className="detail-value mono">{detailModal.data.course_code}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Course Type</span>
              <span><Badge status={detailModal.data.course_type} /></span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Assigned Faculty</span>
              <span className="detail-value">{detailModal.data.faculty_name}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Credits</span>
              <span className="detail-value">{detailModal.data.credits} Credits</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Section &amp; Semester</span>
              <span className="detail-value">{detailModal.data.section_name} · Sem {detailModal.data.semester}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Academic Year</span>
              <span className="detail-value">{detailModal.data.academic_year}</span>
            </div>
            <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
              <span className="detail-label">Subject Attendance</span>
              <ProgressBar
                value={detailModal.data.percentage}
                tone={getAttendanceTone(detailModal.data.percentage, detailModal.data.minRequired)}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
