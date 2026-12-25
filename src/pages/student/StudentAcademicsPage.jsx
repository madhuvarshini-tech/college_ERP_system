import React, { useMemo, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ClockCounterClockwise,
  GraduationCap,
  CalendarPlus,
  CheckCircle,
  BookOpen,
  CalendarBlank,
  ClipboardText,
  Bell,
  Info,
} from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import Tabs from '../../components/common/Tabs';
import Badge from '../../components/common/Badge';
import ProgressBar from '../../components/common/ProgressBar';
import EmptyState from '../../components/common/EmptyState';
import WeeklyTimetableGrid from '../../components/dashboard/WeeklyTimetableGrid';
import { STUDENT_ACADEMIC_DATA } from '../../data/studentAcademicsData';
import { PROGRAM_TITLES } from '../../data/schemaMeta';
import {
  getStudentAttendanceSummary,
  getCourseAttendanceBreakdown,
  getAttendanceTone,
} from '../../utils/attendance';
import { formatDate } from '../../utils/formatters';

export default function StudentAcademicsPage() {
  const { user } = useAuth();
  const {
    db,
    getStudent,
    getProgram,
    getSection,
    getDept,
    getOffering,
    getAcademicYear,
  } = useData();
  const [searchParams, setSearchParams] = useSearchParams();

  const studentId = user?.linked_id;
  const student = getStudent(studentId);
  const program = student ? getProgram(student.program_id) : null;
  const section = student ? getSection(student.section_id) : null;
  const dept = program ? getDept(program.department_id) : null;
  const policy = program
    ? db.ATTENDANCE_POLICY.find((p) => p.program_id === program.program_id)
    : null;

  const initialTab = searchParams.get('tab');
  const validTab = ['previous', 'current', 'upcoming'].includes(initialTab)
    ? initialTab
    : 'current';
  const [activeTab, setActiveTab] = useState(validTab);
  const [tabLoading, setTabLoading] = useState(false);
  const [showCurrentTimetable, setShowCurrentTimetable] = useState(false);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && ['previous', 'current', 'upcoming'].includes(t) && t !== activeTab) {
      setActiveTab(t);
    }
  }, [searchParams, activeTab]);

  const handleTabChange = (tabId) => {
    if (tabId === activeTab) return;
    setTabLoading(true);
    setActiveTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
    setTimeout(() => setTabLoading(false), 160);
  };

  const academicSupplement = STUDENT_ACADEMIC_DATA[studentId] || null;
  const previousSemesters = academicSupplement?.previousSemesters || [];
  const [selectedPrevSem, setSelectedPrevSem] = useState(
    previousSemesters[0]?.semester || null
  );

  useEffect(() => {
    if (previousSemesters.length > 0 && !previousSemesters.some((s) => s.semester === selectedPrevSem)) {
      setSelectedPrevSem(previousSemesters[0].semester);
    }
  }, [previousSemesters, selectedPrevSem]);

  const activePrevRecord = previousSemesters.find((s) => s.semester === selectedPrevSem) || null;

  // Overall CGPA & semester-wise cumulative CGPA across completed semesters
  const semesterCgpaMap = useMemo(() => {
    const asc = [...previousSemesters].sort((a, b) => a.semester - b.semester);
    const map = {};
    let runningSum = 0;
    asc.forEach((s, idx) => {
      runningSum += s.sgpa;
      map[s.semester] = (runningSum / (idx + 1)).toFixed(2);
    });
    return map;
  }, [previousSemesters]);

  const cgpaSummary = useMemo(() => {
    if (previousSemesters.length === 0) return { cgpa: '—', avgAtt: 0, totalCredits: 0 };
    const totalSgpa = previousSemesters.reduce((acc, s) => acc + s.sgpa, 0);
    const totalAtt = previousSemesters.reduce((acc, s) => acc + s.attendance_percentage, 0);
    const totalCredits = previousSemesters.reduce(
      (acc, s) => acc + s.subjects.reduce((cAcc, sub) => cAcc + sub.credits, 0),
      0
    );
    return {
      cgpa: (totalSgpa / previousSemesters.length).toFixed(2),
      avgAtt: Math.round(totalAtt / previousSemesters.length),
      totalCredits,
    };
  }, [previousSemesters]);

  // Current semester ER data
  const attSummary = useMemo(() => getStudentAttendanceSummary(db, studentId), [db, studentId]);
  const courseBreakdown = useMemo(() => getCourseAttendanceBreakdown(db, studentId), [db, studentId]);

  const myEnrollments = useMemo(
    () => db.ENROLLMENTS.filter((e) => e.student_id === studentId && e.status === 'ENROLLED'),
    [db.ENROLLMENTS, studentId]
  );

  const mySlots = useMemo(() => {
    const offeringIds = new Set(myEnrollments.map((e) => e.offering_id));
    return db.TIMETABLE_SLOTS.filter((s) => offeringIds.has(s.offering_id));
  }, [db.TIMETABLE_SLOTS, myEnrollments]);

  const currentAcademicYear = useMemo(() => {
    const firstOff = myEnrollments.length > 0 ? getOffering(myEnrollments[0].offering_id) : null;
    const ay = firstOff
      ? getAcademicYear(firstOff.academic_year_id)
      : db.ACADEMIC_YEARS[db.ACADEMIC_YEARS.length - 1];
    return ay?.label || '2026–2027';
  }, [myEnrollments, db.ACADEMIC_YEARS, getOffering, getAcademicYear]);

  const currentSubjects = useMemo(() => {
    const metaMap = academicSupplement?.currentOfferingsMeta || {};
    return courseBreakdown.map((c) => {
      const meta = metaMap[c.offering_id];
      return {
        ...c,
        credits: meta?.credits ?? 3,
        internal_marks: meta ? `${meta.internal_marks} / ${meta.max_internal}` : 'Not published',
        internal_raw: meta?.internal_marks ?? null,
        max_internal: meta?.max_internal ?? 40,
      };
    });
  }, [courseBreakdown, academicSupplement]);

  const avgInternalPct = useMemo(() => {
    const published = currentSubjects.filter((s) => s.internal_raw !== null);
    if (published.length === 0) return '—';
    const pct =
      published.reduce((acc, s) => acc + (s.internal_raw / s.max_internal) * 100, 0) /
      published.length;
    return `${Math.round(pct)}%`;
  }, [currentSubjects]);

  const upcomingExams = academicSupplement?.upcomingExams || [];
  const assignments = academicSupplement?.assignmentsAndAnnouncements || [];
  const upcomingSem = academicSupplement?.upcomingSemester || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Academic Details"
        subtitle={`${student?.name || ''} (${student?.roll_no || ''}) · ${
          program ? `${program.code} — ${PROGRAM_TITLES[program.code] || ''}` : ''
        }`}
        actions={<Badge variant="info">Read-Only Academic Record</Badge>}
      />

      {/* Three Academic Navigation Tabs */}
      <Tabs
        activeTab={activeTab}
        onChange={handleTabChange}
        tabs={[
          {
            id: 'previous',
            label: 'Previous Semesters',
            icon: ClockCounterClockwise,
            count: previousSemesters.length,
          },
          {
            id: 'current',
            label: 'Current Semester',
            icon: GraduationCap,
            count: currentSubjects.length,
          },
          {
            id: 'upcoming',
            label: 'Upcoming Semester',
            icon: CalendarPlus,
          },
        ]}
      />

      {/* ====================================================================
          1. PREVIOUS SEMESTERS
         ==================================================================== */}
      {tabLoading ? (
        <Card>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="skeleton" style={{ height: 22, width: '38%' }} />
            <div className="skeleton" style={{ height: 14, width: '64%' }} />
            <div className="skeleton" style={{ height: 120, width: '100%', marginTop: 6 }} />
          </div>
        </Card>
      ) : activeTab === 'previous' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {previousSemesters.length === 0 ? (
            <Card>
              <EmptyState
                icon={ClockCounterClockwise}
                title="No previous semester records"
                description="Completed semester results will appear here once published by the examination cell."
              />
            </Card>
          ) : (
            <>
              {/* Overall Cumulative KPIs */}
              <div className="stats-grid">
                <StatCard
                  label="Overall CGPA"
                  value={cgpaSummary.cgpa}
                  meta="Cumulative Grade Point Average"
                  icon={GraduationCap}
                  tone="navy"
                />
                <StatCard
                  label="Completed Semesters"
                  value={previousSemesters.length}
                  meta={`Out of ${program?.duration_sem || 8} semesters`}
                  icon={CheckCircle}
                  tone="success"
                />
                <StatCard
                  label="Total Credits Earned"
                  value={cgpaSummary.totalCredits}
                  meta="All completed subjects passed"
                  icon={BookOpen}
                />
                <StatCard
                  label="Average Attendance"
                  value={`${cgpaSummary.avgAtt}%`}
                  meta="Across completed semesters"
                  icon={CalendarBlank}
                  tone="success"
                />
              </div>

              {/* Semester Selector Cards */}
              <Card
                title="Select Completed Semester"
                subtitle="Click any semester to inspect subject-wise marks, grades, and SGPA."
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                    gap: 12,
                  }}
                >
                  {previousSemesters.map((sem) => {
                    const isSelected = sem.semester === selectedPrevSem;
                    return (
                      <button
                        key={sem.semester}
                        type="button"
                        onClick={() => setSelectedPrevSem(sem.semester)}
                        style={{
                          textAlign: 'left',
                          padding: '14px 16px',
                          borderRadius: 10,
                          border: isSelected
                            ? '2px solid var(--royal-600)'
                            : '1px solid var(--border-default)',
                          backgroundColor: isSelected ? 'var(--royal-50)' : 'var(--bg-subtle)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                          transition: 'all 140ms ease',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 8,
                          }}
                        >
                          <span className="fw-700" style={{ color: 'var(--navy-900)' }}>
                            Semester {sem.semester}
                          </span>
                          <Badge status={sem.status === 'PASS' ? 'APPROVED' : 'REJECTED'}>
                            {sem.status}
                          </Badge>
                        </div>
                        <div className="text-muted" style={{ fontSize: 12 }}>
                          AY {sem.academic_year}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 12.5,
                            marginTop: 2,
                          }}
                        >
                          <span>
                            SGPA: <strong>{sem.sgpa.toFixed(2)}</strong> · CGPA:{' '}
                            <strong>{semesterCgpaMap[sem.semester]}</strong>
                          </span>
                          <span className="text-muted">{sem.attendance_percentage}% Att.</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </Card>

              {/* Selected Semester Subject-Wise Results */}
              {activePrevRecord && (
                <Card
                  title={`Semester ${activePrevRecord.semester} — Subject-Wise Results`}
                  subtitle={`Academic Year ${activePrevRecord.academic_year} · SGPA: ${activePrevRecord.sgpa.toFixed(
                    2
                  )} · Semester CGPA: ${semesterCgpaMap[activePrevRecord.semester]} · Overall CGPA: ${cgpaSummary.cgpa} · Attendance: ${activePrevRecord.attendance_percentage}%`}
                  actions={
                    <Badge status={activePrevRecord.status === 'PASS' ? 'APPROVED' : 'REJECTED'} dot>
                      Result: {activePrevRecord.status}
                    </Badge>
                  }
                  compact
                >
                  <div className="table-scroll" style={{ margin: '-14px -20px' }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Code</th>
                          <th>Subject Name</th>
                          <th>Credits</th>
                          <th>Internal</th>
                          <th>External</th>
                          <th>Total</th>
                          <th>Grade</th>
                          <th>Result</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activePrevRecord.subjects.map((sub) => (
                          <tr key={sub.code}>
                            <td className="mono fw-600">{sub.code}</td>
                            <td className="fw-600">{sub.name}</td>
                            <td className="tabular">{sub.credits}</td>
                            <td className="tabular">{sub.internal}</td>
                            <td className="tabular">{sub.external}</td>
                            <td className="tabular fw-700">{sub.total}</td>
                            <td>
                              <Badge variant="navy">{sub.grade}</Badge>
                            </td>
                            <td>
                              <Badge status={sub.result === 'PASS' ? 'APPROVED' : 'REJECTED'} dot>
                                {sub.result}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      )}

      {/* ====================================================================
          2. CURRENT SEMESTER
         ==================================================================== */}
      {!tabLoading && activeTab === 'current' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Ongoing Semester Banner Card */}
          <Card
            title={`Semester ${student?.current_semester ?? '—'} — Ongoing Academic Term`}
            subtitle={`Academic Year ${currentAcademicYear} · Department of ${dept?.name || '—'}`}
            actions={<Badge variant="info" dot>Ongoing Semester</Badge>}
          >
            <div className="detail-grid cols-3">
              <div className="detail-item">
                <span className="detail-label">Department</span>
                <span className="detail-value">{dept?.name || '—'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Programme</span>
                <span className="detail-value">
                  {program ? `${program.code} (${PROGRAM_TITLES[program.code] || ''})` : '—'}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Section &amp; Batch</span>
                <span className="detail-value">
                  Section {section?.name} · Batch {section?.batch_year}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Current Semester</span>
                <span className="detail-value">Semester {student?.current_semester}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Academic Year</span>
                <span className="detail-value">{currentAcademicYear}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Attendance Policy</span>
                <span className="detail-value text-royal fw-600">
                  {policy?.min_percentage ?? 75}% minimum required
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Overall CGPA</span>
                <span className="detail-value fw-700 text-navy">{cgpaSummary.cgpa}</span>
              </div>
            </div>
          </Card>

          {/* Current Semester KPIs */}
          <div className="stats-grid">
            <StatCard
              label="Current Attendance"
              value={`${attSummary.percentage}%`}
              meta={`${attSummary.attended} / ${attSummary.total} classes attended`}
              icon={GraduationCap}
              tone={getAttendanceTone(attSummary.percentage, attSummary.minRequired)}
            />
            <StatCard
              label="Present / Absent"
              value={`${attSummary.present} / ${attSummary.absent}`}
              meta={
                attSummary.late + attSummary.excused > 0
                  ? `${attSummary.late} late · ${attSummary.excused} excused`
                  : 'From ATTENDANCE_RECORDS'
              }
              icon={CheckCircle}
              tone="success"
            />
            <StatCard
              label="Overall CGPA"
              value={cgpaSummary.cgpa}
              meta={`${previousSemesters.length} completed semesters`}
              icon={BookOpen}
              tone="navy"
            />
            <StatCard
              label="Internal Assessment Avg"
              value={avgInternalPct}
              meta={`${currentSubjects.length} enrolled subjects`}
              icon={ClipboardText}
            />
          </div>

          {/* Enrolled Subjects + Internal Marks + Attendance Bars */}
          <Card
            title="Enrolled Subjects &amp; Attendance Standing"
            subtitle="Subject credits, assigned faculty, internal marks, and live attendance progress."
            compact
          >
            {currentSubjects.length === 0 ? (
              <EmptyState
                title="No active enrollments"
                description="You have no enrolled subjects in the current semester."
              />
            ) : (
              <div className="table-scroll" style={{ margin: '-14px -20px' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Subject Name</th>
                      <th>Credits</th>
                      <th>Assigned Faculty</th>
                      <th>Internal Marks</th>
                      <th style={{ width: 170 }}>Attendance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentSubjects.map((sub) => (
                      <tr key={sub.offering_id}>
                        <td className="mono fw-600">{sub.course_code}</td>
                        <td>
                          <div className="fw-600">{sub.course_name}</div>
                          <div className="text-muted" style={{ fontSize: 11.5 }}>{sub.course_type}</div>
                        </td>
                        <td className="tabular">{sub.credits}</td>
                        <td>{sub.faculty_name}</td>
                        <td className="tabular fw-600">{sub.internal_marks}</td>
                        <td>
                          <ProgressBar
                            value={sub.percentage}
                            tone={getAttendanceTone(sub.percentage, sub.minRequired)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Upcoming Examinations + Assignments & Announcements */}
          <div className="dashboard-grid-equal">
            <Card title="Examinations" subtitle="Exam schedule, courses examined, date, and maximum marks" compact>
              {upcomingExams.length === 0 ? (
                <p className="text-muted" style={{ padding: '12px 0' }}>
                  No examinations scheduled yet.
                </p>
              ) : (
                <div className="table-scroll" style={{ margin: '-14px -20px' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Exam</th>
                        <th>Courses Examined</th>
                        <th>Date</th>
                        <th>Marks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {upcomingExams.map((ex) => (
                        <tr key={ex.id}>
                          <td className="fw-600">{ex.exam}</td>
                          <td>
                            <div className="mono fw-600">{ex.code}</div>
                            <div className="text-muted" style={{ fontSize: 11.5 }}>{ex.subject}</div>
                          </td>
                          <td className="tabular" style={{ fontSize: 12.5 }}>
                            <div className="fw-600">{formatDate(ex.date)}</div>
                            <div className="text-muted">{ex.time}</div>
                          </td>
                          <td>
                            <Badge variant="navy">{ex.marks}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <Card title="Assignments &amp; Academic Announcements" compact>
              {assignments.length === 0 ? (
                <p className="text-muted" style={{ padding: '12px 0' }}>
                  No pending assignments or announcements.
                </p>
              ) : (
                <div className="activity-list" style={{ margin: '-14px -20px' }}>
                  {assignments.map((item) => (
                    <div key={item.id} className="activity-item" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div className="activity-title">{item.title}</div>
                        <div className="activity-meta">
                          {item.kind} · Due {formatDate(item.due)}
                        </div>
                      </div>
                      <Badge
                        variant={
                          item.status === 'Submitted'
                            ? 'success'
                            : item.status === 'Pending'
                            ? 'warning'
                            : 'info'
                        }
                      >
                        {item.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Weekly Timetable */}
          <Card
            title="Current Semester Timetable"
            subtitle="Click to view your weekly class schedule."
            actions={
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowCurrentTimetable((v) => !v)}
                >
                  {showCurrentTimetable ? 'Hide Timetable' : 'Show Timetable'}
                </button>
                <Link to="/student/timetable" className="link-btn">
                  Full Page →
                </Link>
              </div>
            }
          >
            {!showCurrentTimetable ? (
              <button
                type="button"
                onClick={() => setShowCurrentTimetable(true)}
                style={{
                  width: '100%',
                  padding: '18px 16px',
                  borderRadius: 6,
                  border: '1px dashed var(--border-strong)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--navy-900)',
                  fontWeight: 600,
                  fontSize: 13.5,
                  textAlign: 'center',
                }}
              >
                Current Semester Timetable — Click to View Schedule ({mySlots.length} slots)
              </button>
            ) : (
              <WeeklyTimetableGrid slots={mySlots} showFaculty showSection={false} />
            )}
          </Card>
        </div>
      )}

      {/* ====================================================================
          3. UPCOMING SEMESTER
         ==================================================================== */}
      {!tabLoading && activeTab === 'upcoming' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {!upcomingSem ? (
            <Card>
              <EmptyState
                icon={CalendarPlus}
                title="Upcoming Semester Not Yet Announced"
                description={`Details for Semester ${(student?.current_semester || 1) + 1} have not been published by the academic office yet.`}
              />
            </Card>
          ) : (
            <>
              <Card
                title={`Semester ${upcomingSem.semester} — Upcoming Academic Term`}
                subtitle="Preview of published curriculum, registration status, and academic schedule."
                actions={
                  <Badge
                    variant={upcomingSem.registration_status === 'OPEN' ? 'success' : 'warning'}
                    dot
                  >
                    Registration: {upcomingSem.registration_status}
                  </Badge>
                }
              >
                <div className="detail-grid cols-3">
                  <div className="detail-item">
                    <span className="detail-label">Next Semester</span>
                    <span className="detail-value">Semester {upcomingSem.semester}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Expected Academic Year</span>
                    <span className="detail-value">{upcomingSem.expected_academic_year}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Expected Start Date</span>
                    <span className="detail-value tabular">
                      {upcomingSem.expected_start_date
                        ? formatDate(upcomingSem.expected_start_date)
                        : 'Not yet announced'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Course Registration Status</span>
                    <span className="detail-value">{upcomingSem.registration_status}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Department &amp; Programme</span>
                    <span className="detail-value">
                      {dept?.code} · {program?.code}
                    </span>
                  </div>
                </div>
              </Card>

              <Card
                title="Upcoming Subjects &amp; Faculty Allocation"
                subtitle="Unpublished faculty allocations are marked as Not yet announced."
                compact
              >
                {upcomingSem.subjects.length === 0 ? (
                  <p className="text-muted">Subject list not yet announced.</p>
                ) : (
                  <div className="table-scroll" style={{ margin: '-14px -20px' }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Course Code</th>
                          <th>Subject Name</th>
                          <th>Credits</th>
                          <th>Faculty Allocation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {upcomingSem.subjects.map((sub) => (
                          <tr key={sub.code}>
                            <td className="mono fw-600">{sub.code}</td>
                            <td className="fw-600">{sub.name}</td>
                            <td className="tabular">{sub.credits}</td>
                            <td>
                              {sub.faculty ? (
                                <span>{sub.faculty}</span>
                              ) : (
                                <Badge variant="neutral">Not yet announced</Badge>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>

              <Card
                title="Important Academic Notifications"
                actions={<Bell size={16} className="text-muted" />}
                compact
              >
                {upcomingSem.notifications.length === 0 ? (
                  <p className="text-muted">No upcoming semester notifications yet.</p>
                ) : (
                  <div className="activity-list" style={{ margin: '-14px -20px' }}>
                    {upcomingSem.notifications.map((n) => (
                      <div key={n.id} className="activity-item">
                        <span className={`activity-icon ${n.tone}`}>
                          <Info size={16} weight="bold" />
                        </span>
                        <div>
                          <div className="activity-title">{n.title}</div>
                          <div className="activity-meta">{n.detail}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </>
          )}
        </div>
      )}
    </div>
  );
}
