import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  UsersThree,
  CalendarPlus,
  ChartBar,
  EnvelopeOpen,
  CalendarBlank,
  CalendarCheck,
  Clock,
  ArrowRight,
  QrCode,
  FileText,
} from '@phosphor-icons/react';
import campusImage from '../../assets/college-campus.jpg';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { PERIOD_TIMES } from '../../data/schemaMeta';
import { calcPercentage } from '../../utils/attendance';
import { formatDate, getInitials } from '../../utils/formatters';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const { db, getCourse, getSection, getProgram, getStudent, getFaculty, getDept } = useData();
  const facultyId = user?.linked_id;
  const facultyRecord = getFaculty(facultyId);
  const departmentRecord = facultyRecord ? getDept(facultyRecord.department_id) : null;

  const myOfferings = useMemo(
    () => db.COURSE_OFFERINGS.filter((o) => o.faculty_id === facultyId),
    [db.COURSE_OFFERINGS, facultyId]
  );

  const myOfferingIds = useMemo(() => new Set(myOfferings.map((o) => o.offering_id)), [myOfferings]);
  const mySectionIds = useMemo(() => new Set(myOfferings.map((o) => o.section_id)), [myOfferings]);
  const totalSectionStudents = useMemo(
    () => db.STUDENTS.filter((s) => mySectionIds.has(s.section_id)).length,
    [db.STUDENTS, mySectionIds]
  );

  const mySlots = useMemo(
    () => db.TIMETABLE_SLOTS.filter((s) => myOfferingIds.has(s.offering_id)),
    [db.TIMETABLE_SLOTS, myOfferingIds]
  );

  const mySessions = useMemo(
    () => db.CLASS_SESSIONS.filter((s) => myOfferingIds.has(s.offering_id)),
    [db.CLASS_SESSIONS, myOfferingIds]
  );

  const upcomingSessions = mySessions
    .filter((s) => s.status === 'SCHEDULED')
    .sort((a, b) => a.session_date.localeCompare(b.session_date));

  const mySessionIds = useMemo(() => new Set(mySessions.map((s) => s.session_id)), [mySessions]);
  const myRecords = db.ATTENDANCE_RECORDS.filter((r) => mySessionIds.has(r.session_id));
  const avgAttendance = calcPercentage(myRecords);

  const pendingLeaves = db.LEAVE_REQUESTS.filter((l) => {
    if (l.status !== 'PENDING') return false;
    const stu = getStudent(l.student_id);
    return stu && mySectionIds.has(stu.section_id);
  });

  const todaySlots = mySlots
    .filter((s) => s.day_of_week === 'MON')
    .sort((a, b) => a.period_no - b.period_no);

  const kpis = [
    {
      label: 'Assigned Courses',
      value: myOfferings.length,
      meta: 'Active Offerings',
      icon: GraduationCap,
      tone: 'blue',
      to: '/faculty/courses',
    },
    {
      label: 'Assigned Sections',
      value: mySectionIds.size,
      meta: `${totalSectionStudents} total students`,
      icon: UsersThree,
      tone: 'teal',
      to: '/faculty/sections',
    },
    {
      label: 'Upcoming Sessions',
      value: upcomingSessions.length,
      meta: 'Scheduled classes',
      icon: CalendarPlus,
      tone: 'purple',
      to: '/faculty/sessions',
    },
    {
      label: 'Attendance Average',
      value: `${avgAttendance}%`,
      meta: `${myRecords.length} records marked`,
      icon: ChartBar,
      tone: 'green',
      to: '/faculty/records',
    },
    {
      label: 'Pending Leaves',
      value: pendingLeaves.length,
      meta: 'From assigned sections',
      icon: EnvelopeOpen,
      tone: 'amber',
      to: '/faculty/leaves',
    },
  ];

  return (
    <div className="fp-wrap">
      {/* Top Welcome Banner + Floating 5 KPI Cards */}
      <section className="fp-banner-wrap" aria-label="Faculty welcome and overview metrics">
        <div
          className="fp-banner-bg"
          style={{ backgroundImage: `url(${campusImage})` }}
          aria-hidden="true"
        />
        <div className="fp-banner-scrim" aria-hidden="true" />

        <div className="fp-banner-head">
          <h1 className="fp-hero-title">
            Good Morning, {facultyRecord?.name || user?.display_name}!
          </h1>
          <p className="fp-hero-sub">
            Manage your classes, track attendance and stay updated.
          </p>
        </div>

        <div className="fp-kpi-grid" style={{ position: 'relative', zIndex: 2 }}>
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} to={item.to} className="fp-kpi-card">
                <span className={`fp-kpi-icon ${item.tone}`} aria-hidden="true">
                  <Icon size={21} weight="duotone" />
                </span>
                <div className="fp-kpi-body">
                  <div className="fp-kpi-label">{item.label}</div>
                  <div className="fp-kpi-value">{item.value}</div>
                  <div className="fp-kpi-meta">{item.meta}</div>
                </div>
                <ArrowRight size={14} weight="bold" className="fp-kpi-arrow" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Middle 2-Column Row: Today's Timetable + Upcoming Class Sessions */}
      <section className="fp-grid-2">
        <article className="fp-navy-card">
          <div className="fp-navy-head">
            <span className="fp-navy-title">
              <CalendarBlank size={17} weight="duotone" />
              <span>Today&apos;s Timetable (Monday)</span>
            </span>
            <Link to="/faculty/timetable" className="fp-navy-link">
              View Full Week <ArrowRight size={13} weight="bold" />
            </Link>
          </div>

          {todaySlots.length === 0 ? (
            <p className="text-muted" style={{ padding: 20 }}>
              No classes scheduled for today.
            </p>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Course</th>
                    <th>Section</th>
                    <th>Room</th>
                  </tr>
                </thead>
                <tbody>
                  {todaySlots.map((slot) => {
                    const off = myOfferings.find((o) => o.offering_id === slot.offering_id);
                    const course = off ? getCourse(off.course_id) : null;
                    const sec = off ? getSection(off.section_id) : null;
                    const prog = sec ? getProgram(sec.program_id) : null;
                    return (
                      <tr key={slot.slot_id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                            <Clock size={15} className="text-royal" />
                            <div>
                              <div className="fw-600">Period {slot.period_no}</div>
                              <div className="text-muted" style={{ fontSize: 11.5 }}>
                                {PERIOD_TIMES[slot.period_no]}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="fw-600">{course?.name}</div>
                          <div className="mono text-muted" style={{ fontSize: 11.5 }}>
                            {course?.code}
                          </div>
                        </td>
                        <td>
                          {prog?.code} · Sec {sec?.name}
                        </td>
                        <td>
                          <Badge variant={course?.type === 'LAB' ? 'info' : 'navy'}>
                            {slot.room}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="fp-navy-card">
          <div className="fp-navy-head">
            <span className="fp-navy-title">
              <CalendarCheck size={17} weight="duotone" />
              <span>Upcoming Class Sessions</span>
            </span>
            <Link to="/faculty/sessions" className="fp-navy-link">
              View All <ArrowRight size={13} weight="bold" />
            </Link>
          </div>

          {upcomingSessions.length === 0 ? (
            <p className="text-muted" style={{ padding: 20 }}>
              No upcoming scheduled sessions.
            </p>
          ) : (
            <div className="fp-session-list">
              {upcomingSessions.map((sess) => {
                const off = myOfferings.find((o) => o.offering_id === sess.offering_id);
                const course = off ? getCourse(off.course_id) : null;
                const sec = off ? getSection(off.section_id) : null;
                return (
                  <div key={sess.session_id} className="fp-session-row">
                    <div className="fp-session-left">
                      <span className="fp-session-icon" aria-hidden="true">
                        <CalendarBlank size={17} weight="duotone" />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div className="fw-600" style={{ fontSize: 13 }}>
                          {course?.code} — {course?.name}
                        </div>
                        <div className="text-muted" style={{ fontSize: 12, marginTop: 2 }}>
                          {formatDate(sess.session_date)} · Section {sec?.name} · Manual Attendance
                        </div>
                      </div>
                    </div>
                    <Link to={`/faculty/attendance?session=${sess.session_id}`}>
                      <Button variant="secondary" size="sm">
                        Take
                      </Button>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </section>

      {/* Bottom Row: Pending Student Leave Requests */}
      <article className="fp-navy-card">
        <div className="fp-navy-head">
          <span className="fp-navy-title">
            <FileText size={17} weight="duotone" />
            <span>Pending Student Leave Requests</span>
          </span>
          <Link to="/faculty/leaves" className="fp-navy-link">
            Review all <ArrowRight size={13} weight="bold" />
          </Link>
        </div>

        {pendingLeaves.length === 0 ? (
          <p className="text-muted" style={{ padding: 20 }}>
            No pending leave requests from your sections.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Type</th>
                  <th>Dates</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pendingLeaves.slice(0, 5).map((req) => {
                  const stu = getStudent(req.student_id);
                  return (
                    <tr key={req.request_id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span
                            className="avatar"
                            style={{
                              borderRadius: 999,
                              backgroundColor: '#e0e7ff',
                              color: '#1e40af',
                              fontSize: 11,
                            }}
                          >
                            {getInitials(stu?.name)}
                          </span>
                          <div>
                            <div className="fw-600">{stu?.name}</div>
                            <div className="mono text-muted" style={{ fontSize: 11.5 }}>
                              {stu?.roll_no}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge variant={req.type === 'MEDICAL' ? 'info' : 'neutral'}>
                          {req.type}
                        </Badge>
                      </td>
                      <td className="tabular">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <CalendarBlank size={14} className="text-muted" />
                          <span>
                            {formatDate(req.from_date)} – {formatDate(req.to_date)}
                          </span>
                        </span>
                      </td>
                      <td>
                        <Badge status={req.status} dot />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </div>
  );
}
