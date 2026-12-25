import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  CalendarBlank,
  CalendarCheck,
  ChartBar,
  Lightning,
  Clock,
  BookOpen,
  Megaphone,
  ArrowRight,
  Trophy,
  TrendUp,
  Books,
  PaperPlaneTilt,
  FileText,
  Question,
  CheckCircle,
} from '@phosphor-icons/react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
} from 'recharts';
import campusImage from '../../assets/student-dashboard-banner.jpg';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useNotifications } from '../../context/NotificationContext';
import { PERIOD_TIMES, DAY_LABELS } from '../../data/schemaMeta';
import { STUDENT_ACADEMIC_DATA } from '../../data/studentAcademicsData';
import { CALENDAR_EVENTS } from '../../data/studentPortalData';
import {
  getStudentAttendanceSummary,
  getCourseAttendanceBreakdown,
} from '../../utils/attendance';
import { formatDate, getInitials } from '../../utils/formatters';

function toRoman(num) {
  const map = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII' };
  return map[num] || String(num ?? '—');
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const {
    db,
    getStudent,
    getProgram,
    getDept,
    getOffering,
    getCourse,
  } = useData();
  const { notifications } = useNotifications();
  const studentId = user?.linked_id;

  const student = getStudent(studentId);
  const program = student ? getProgram(student.program_id) : null;
  const dept = program ? getDept(program.department_id) : null;

  const attSummary = useMemo(() => getStudentAttendanceSummary(db, studentId), [db, studentId]);
  const courseBreakdown = useMemo(() => getCourseAttendanceBreakdown(db, studentId), [db, studentId]);

  const myEnrollments = useMemo(
    () => db.ENROLLMENTS.filter((e) => e.student_id === studentId && e.status === 'ENROLLED'),
    [db.ENROLLMENTS, studentId]
  );
  const myOfferingIds = useMemo(
    () => new Set(myEnrollments.map((e) => e.offering_id)),
    [myEnrollments]
  );

  // Course-type breakdown (Theory / Lab / Elective) from actual enrolled attendance
  const typeBreakdown = useMemo(() => {
    const groups = [
      { type: 'THEORY', label: 'Theory', color: '#2563eb' },
      { type: 'LAB', label: 'Lab', color: '#059669' },
      { type: 'ELECTIVE', label: 'Elective', color: '#7c3aed' },
    ];
    return groups
      .map((g) => {
        const items = courseBreakdown.filter((c) => c.course_type === g.type);
        if (items.length === 0) return null;
        const attended = items.reduce((s, i) => s + i.present + i.late + i.excused, 0);
        const total = items.reduce((s, i) => s + i.total, 0);
        const pct = total > 0 ? Math.round((attended / total) * 100) : 0;
        return { ...g, pct };
      })
      .filter(Boolean);
  }, [courseBreakdown]);

  // Previous semester GPA / CGPA data for performance trend
  const academicSupplement = STUDENT_ACADEMIC_DATA[studentId] || null;
  const previousSemesters = useMemo(
    () => [...(academicSupplement?.previousSemesters || [])].sort((a, b) => a.semester - b.semester),
    [academicSupplement]
  );

  const cgpaSummary = useMemo(() => {
    if (previousSemesters.length === 0) {
      return { cgpa: '—', standing: 'Academic Record Active', prevSgpa: '—', prevSem: null, improving: false };
    }
    const avg = previousSemesters.reduce((s, sem) => s + sem.sgpa, 0) / previousSemesters.length;
    const cgpa = avg.toFixed(2);
    const last = previousSemesters[previousSemesters.length - 1];
    const prev = previousSemesters.length > 1 ? previousSemesters[previousSemesters.length - 2] : null;
    const standing =
      avg >= 8.5
        ? 'First Class with Distinction'
        : avg >= 7.0
        ? 'First Class'
        : 'Good Academic Standing';
    return {
      cgpa,
      standing,
      prevSgpa: last.sgpa.toFixed(2),
      prevSem: last.semester,
      improving: prev ? last.sgpa >= prev.sgpa : true,
    };
  }, [previousSemesters]);

  const gpaTrendData = useMemo(
    () =>
      previousSemesters.map((s) => ({
        name: `Sem ${toRoman(s.semester)}`,
        sgpa: s.sgpa,
      })),
    [previousSemesters]
  );

  // Today's / Upcoming classes from TIMETABLE_SLOTS
  const todayObj = new Date();
  const dayKeys = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const currentDayKey = dayKeys[todayObj.getDay()] === 'SUN' ? 'MON' : dayKeys[todayObj.getDay()];

  const upcomingClasses = useMemo(() => {
    const todays = db.TIMETABLE_SLOTS.filter(
      (s) => myOfferingIds.has(s.offering_id) && s.day_of_week === currentDayKey
    ).sort((a, b) => a.period_no - b.period_no);
    const source =
      todays.length > 0
        ? todays
        : db.TIMETABLE_SLOTS.filter((s) => myOfferingIds.has(s.offering_id)).slice(0, 3);
    return source.slice(0, 3).map((slot) => {
      const off = getOffering(slot.offering_id);
      const course = off ? getCourse(off.course_id) : null;
      const startTime = (PERIOD_TIMES[slot.period_no] || '').split('–')[0]?.trim() || `Period ${slot.period_no}`;
      return {
        slot_id: slot.slot_id,
        time: startTime,
        dayLabel: DAY_LABELS[slot.day_of_week] || slot.day_of_week,
        courseName: course?.name || '—',
        typeLabel: course?.type === 'LAB' ? 'Lab' : course?.type === 'ELECTIVE' ? 'Elective' : 'Theory',
        room: slot.room,
      };
    });
  }, [db.TIMETABLE_SLOTS, myOfferingIds, currentDayKey, getOffering, getCourse]);

  // Announcements from student notifications + calendar events
  const announcements = useMemo(() => {
    const colors = ['#2563eb', '#7c3aed', '#059669'];
    const items = notifications.slice(0, 3).map((n, idx) => ({
      id: n.id,
      title: n.title,
      date: formatDate(n.date),
      color: colors[idx % colors.length],
      to: '/student/notifications',
    }));
    if (items.length < 3) {
      CALENDAR_EVENTS.slice(0, 3 - items.length).forEach((ev, idx) => {
        items.push({
          id: `ev-${ev.id}`,
          title: ev.title,
          date: formatDate(ev.date),
          color: colors[(items.length + idx) % colors.length],
          to: '/student/calendar',
        });
      });
    }
    return items;
  }, [notifications]);

  // SVG Donut geometry
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const pctClamped = Math.max(0, Math.min(100, attSummary.percentage || 0));
  const strokeDashoffset = circumference - (pctClamped / 100) * circumference;
  const donutColor = attSummary.isBelowPolicy ? '#dc2626' : '#10b981';

  const currSem = student?.current_semester ?? 5;
  const yearNum = Math.max(1, Math.ceil(currSem / 2));

  const quickActions = [
    { label: 'View Timetable', icon: CalendarBlank, to: '/student/timetable' },
    { label: 'Check Results', icon: CheckCircle, to: '/student/academics?tab=previous' },
    { label: 'My Courses', icon: Books, to: '/student/courses' },
    { label: 'Apply Leave', icon: PaperPlaneTilt, to: '/student/leaves' },
    { label: 'Documents', icon: FileText, to: '/student/documents' },
    { label: 'Help Centre', icon: Question, to: '/student/help' },
  ];

  return (
    <div className="sp-wrap">
      {/* ====================================================================
          TOP ROW: Student Identity Card (Left) + Welcome Campus Banner (Right)
         ==================================================================== */}
      <section className="sp-model-top" aria-label="Student overview and welcome">
        <div className="sp-model-profile">
          <div className="sp-model-profile-top">
            <div className="sp-model-avatar-wrap">
              <div className="sp-model-avatar" aria-hidden="true">
                {getInitials(student?.name || user?.display_name)}
              </div>
              <span className="sp-model-status-dot" title={student?.status || 'ACTIVE'} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="sp-model-name">{student?.name || user?.display_name}</div>
              <div className="sp-model-reg">Reg. No: {student?.roll_no || '—'}</div>
              <div className="sp-model-dept">
                {program?.code || 'B.Tech'} – {dept?.name || 'Engineering'}
              </div>
            </div>
          </div>

          <div className="sp-model-profile-foot">
            <div className="sp-model-meta-cell">
              <span className="sp-model-meta-icon">
                <GraduationCap size={18} weight="fill" />
              </span>
              <div>
                <div className="sp-model-meta-lbl">Year</div>
                <div className="sp-model-meta-val">{toRoman(yearNum)}</div>
              </div>
            </div>
            <div className="sp-model-meta-cell">
              <span className="sp-model-meta-icon">
                <CalendarBlank size={18} weight="duotone" />
              </span>
              <div>
                <div className="sp-model-meta-lbl">Semester</div>
                <div className="sp-model-meta-val">{toRoman(currSem)}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="sp-hero-banner sp-hero-banner--img">
          <img
            src={campusImage}
            alt={`Welcome back, ${student?.name || user?.display_name}`}
            className="sp-hero-full-img"
          />
        </div>
      </section>

      {/* ====================================================================
          MIDDLE ROW: Attendance Overview | Academic Performance | Quick Actions
         ==================================================================== */}
      <section className="sp-model-grid-3" aria-label="Attendance, performance and quick actions">
        {/* Card 1: Attendance Overview */}
        <article className="sp-model-card">
          <div className="sp-model-card-head">
            <span className="sp-model-card-title">
              <CalendarCheck size={18} color="#1a3361" weight="duotone" />
              <span>Attendance Overview</span>
            </span>
            <Link to="/student/attendance" className="sp-model-card-link">
              View Details <ArrowRight size={13} weight="bold" />
            </Link>
          </div>

          <div className="sp-donut-row">
            <div className="sp-donut-wrap">
              <svg width="118" height="118" viewBox="0 0 118 118" aria-label={`Overall attendance ${pctClamped}%`}>
                <circle
                  cx="59"
                  cy="59"
                  r={radius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="11"
                />
                <circle
                  cx="59"
                  cy="59"
                  r={radius}
                  fill="none"
                  stroke={donutColor}
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 59 59)"
                />
              </svg>
              <div className="sp-donut-center">
                <span className="sp-donut-pct">{pctClamped}%</span>
                <span className="sp-donut-sub">Overall Attendance</span>
              </div>
            </div>

            <div className="sp-type-list">
              {typeBreakdown.length > 0 ? (
                typeBreakdown.map((t) => (
                  <div key={t.type} className="sp-type-item">
                    <span className="sp-type-left">
                      <span className="sp-dot" style={{ backgroundColor: t.color }} />
                      <span>{t.label}</span>
                    </span>
                    <span className="fw-700 tabular">{t.pct}%</span>
                  </div>
                ))
              ) : (
                <div className="text-muted" style={{ fontSize: 12.5 }}>
                  {attSummary.attended} / {attSummary.total} classes attended
                </div>
              )}
            </div>
          </div>
        </article>

        {/* Card 2: Academic Performance */}
        <article className="sp-model-card">
          <div className="sp-model-card-head">
            <span className="sp-model-card-title">
              <ChartBar size={18} color="#1a3361" weight="duotone" />
              <span>Academic Performance</span>
            </span>
            <Link to="/student/academics?tab=previous" className="sp-model-card-link">
              View Marks <ArrowRight size={13} weight="bold" />
            </Link>
          </div>

          <div className="sp-perf-top">
            <div>
              <div className="sp-cgpa-big">{cgpaSummary.cgpa}</div>
              <div className="sp-cgpa-lbl">CGPA</div>
            </div>
            <div className="sp-distinction-pill">
              <Trophy size={17} weight="fill" color="#d97706" />
              <span>{cgpaSummary.standing}</span>
            </div>
          </div>

          <div style={{ width: '100%', height: 92 }}>
            {gpaTrendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={gpaTrendData} margin={{ top: 6, right: 8, left: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="spGpaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} SGPA`, 'GPA']}
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 8,
                      border: '1px solid #e2e8f0',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sgpa"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fill="url(#spGpaFill)"
                    dot={{ r: 3.5, fill: '#2563eb', stroke: '#ffffff', strokeWidth: 1.5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-muted" style={{ fontSize: 12.5, paddingTop: 24, textAlign: 'center' }}>
                Previous semester GPA trend will appear after Semester 1 results.
              </div>
            )}
          </div>
        </article>

        {/* Card 3: Quick Actions (Dark Navy) */}
        <article className="sp-quick-card">
          <div className="sp-model-card-head">
            <span className="sp-model-card-title" style={{ color: '#ffffff' }}>
              <Lightning size={18} color="#f3d48c" weight="fill" />
              <span>Quick Actions</span>
            </span>
          </div>

          <div className="sp-quick-grid">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              return (
                <Link key={qa.to} to={qa.to} className="sp-quick-tile">
                  <Icon size={20} weight="duotone" color="#e2e8f0" />
                  <span>{qa.label}</span>
                </Link>
              );
            })}
          </div>
        </article>
      </section>

      {/* ====================================================================
          BOTTOM ROW: Upcoming Classes | Academic Summary | Announcements
         ==================================================================== */}
      <section className="sp-model-grid-3" aria-label="Upcoming classes, academic summary and announcements">
        {/* Card 1: Upcoming Classes */}
        <article className="sp-model-card">
          <div className="sp-model-card-head">
            <span className="sp-model-card-title">
              <Clock size={18} color="#1a3361" weight="duotone" />
              <span>Upcoming Classes</span>
            </span>
            <Link to="/student/timetable" className="sp-model-card-link">
              View Full Schedule <ArrowRight size={13} weight="bold" />
            </Link>
          </div>

          {upcomingClasses.length === 0 ? (
            <div className="text-muted" style={{ fontSize: 13 }}>
              No upcoming classes scheduled.
            </div>
          ) : (
            <div className="sp-timeline">
              {upcomingClasses.map((cls) => (
                <div key={cls.slot_id} className="sp-timeline-item">
                  <span className="sp-timeline-time">{cls.time}</span>
                  <span className="sp-timeline-track" aria-hidden="true">
                    <span className="sp-timeline-dot" />
                    <span className="sp-timeline-line" />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div className="fw-600" style={{ fontSize: 13, color: 'var(--text-primary)' }}>
                      {cls.courseName}
                    </div>
                    <div className="text-muted" style={{ fontSize: 12 }}>
                      {cls.typeLabel} · {cls.room}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>

        {/* Card 2: Academic Summary */}
        <article className="sp-model-card">
          <div className="sp-model-card-head">
            <span className="sp-model-card-title">
              <BookOpen size={18} color="#1a3361" weight="duotone" />
              <span>Academic Summary</span>
            </span>
          </div>

          <div className="sp-summary-rows">
            <div className="sp-summary-row">
              <span className="text-secondary">
                Previous Semester {cgpaSummary.prevSem ? `(Sem ${toRoman(cgpaSummary.prevSem)})` : ''}
              </span>
              <span className="sp-summary-pill">
                {cgpaSummary.prevSgpa !== '—' ? `${cgpaSummary.prevSgpa} SGPA` : '—'}
              </span>
            </div>
            <div className="sp-summary-row">
              <span className="text-secondary">
                Current Semester (Sem {toRoman(currSem)})
              </span>
              <span className="sp-summary-pill">
                {cgpaSummary.cgpa !== '—' ? `${cgpaSummary.cgpa} CGPA` : 'In Progress'}
              </span>
            </div>
            <div className="sp-summary-row">
              <span className="text-secondary">
                Upcoming Semester (Sem {toRoman(currSem + 1)})
              </span>
              <span className="sp-summary-pill" style={{ backgroundColor: '#f1f5f9', borderColor: '#e2e8f0', color: '#475569' }}>
                {academicSupplement?.upcomingSemester ? 'Scheduled' : '—'}
              </span>
            </div>
          </div>

          <div className="sp-summary-callout">
            <Trophy size={18} weight="fill" color="#d97706" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>
                {cgpaSummary.improving
                  ? 'Your performance is improving!'
                  : 'Keep up your steady academic progress!'}
              </div>
              <div className="sp-stat-bar" style={{ marginTop: 5 }}>
                <div
                  className="sp-stat-bar-fill"
                  style={{
                    width: `${cgpaSummary.cgpa !== '—' ? Math.min(100, Math.round(Number(cgpaSummary.cgpa) * 10)) : 75}%`,
                    backgroundColor: '#2563eb',
                  }}
                />
              </div>
            </div>
            <TrendUp size={18} weight="bold" color="#1a3361" style={{ flexShrink: 0 }} />
          </div>
        </article>

        {/* Card 3: Announcements */}
        <article className="sp-model-card">
          <div className="sp-model-card-head">
            <span className="sp-model-card-title">
              <Megaphone size={18} color="#1a3361" weight="duotone" />
              <span>Announcements</span>
            </span>
            <Link to="/student/notifications" className="sp-model-card-link">
              View All <ArrowRight size={13} weight="bold" />
            </Link>
          </div>

          <div className="sp-announce-list">
            {announcements.map((a) => (
              <Link key={a.id} to={a.to} className="sp-announce-item">
                <span className="sp-announce-left">
                  <span className="sp-dot" style={{ backgroundColor: a.color }} />
                  <span className="sp-announce-title">{a.title}</span>
                </span>
                <span className="sp-announce-date">{a.date}</span>
              </Link>
            ))}
          </div>
        </article>
      </section>

      {/* ====================================================================
          FOOTER STRIP
         ==================================================================== */}
      <footer className="sp-model-footer">
        <span>&copy; 2026 Shree Venkateshwara Hi-Tech Engineering College. All rights reserved.</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontStyle: 'italic' }}>
          <GraduationCap size={15} weight="fill" color="#1a3361" />
          <span>Knowledge Today... Success Tomorrow...</span>
        </span>
      </footer>
    </div>
  );
}
