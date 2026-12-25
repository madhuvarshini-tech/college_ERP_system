import React from 'react';
import { Link } from 'react-router-dom';
import {
  Student,
  ChalkboardTeacher,
  Buildings,
  GraduationCap,
  BookOpen,
  EnvelopeOpen,
  CheckCircle,
  ClockCounterClockwise,
  ArrowRight,
  WarningCircle,
} from '@phosphor-icons/react';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import AttendanceChart from '../../components/dashboard/AttendanceChart';
import {
  calcPercentage,
  getDepartmentAttendanceTrend,
  getStudentAttendanceSummary,
} from '../../utils/attendance';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function AdminDashboard() {
  const { db, getStudent, getRecord } = useData();

  const totalStudents = db.STUDENTS.length;
  const activeStudents = db.STUDENTS.filter((s) => s.status === 'ACTIVE').length;
  const totalFaculty = db.FACULTY.length;
  const totalDepartments = db.DEPARTMENTS.length;
  const totalPrograms = db.PROGRAMS.length;
  const totalCourses = db.COURSES.length;
  const activeEnrollments = db.ENROLLMENTS.filter((e) => e.status === 'ENROLLED').length;
  const overallAttendance = calcPercentage(db.ATTENDANCE_RECORDS);
  const pendingLeaves = db.LEAVE_REQUESTS.filter((l) => l.status === 'PENDING');
  const unverifiedDocs = db.STUDENT_DOCUMENTS.filter((d) => !d.verified).length;
  const deptTrend = getDepartmentAttendanceTrend(db);

  const atRiskStudents = db.STUDENTS.filter((s) => s.status === 'ACTIVE')
    .map((s) => ({ student: s, summary: getStudentAttendanceSummary(db, s.student_id) }))
    .filter((item) => item.summary.isBelowPolicy);

  const recentActivities = [
    ...db.ATTENDANCE_AUDIT_LOG.slice(0, 3).map((log) => {
      const rec = getRecord(log.record_id);
      const stu = rec ? getStudent(rec.student_id) : null;
      return {
        id: `audit-${log.log_id}`,
        icon: ClockCounterClockwise,
        tone: 'info',
        title: `Attendance modified for ${stu?.name || `Record #${log.record_id}`}`,
        meta: `${log.old_status} → ${log.new_status} · ${formatDateTime(log.changed_at)}`,
      };
    }),
    ...db.LEAVE_REQUESTS.slice(0, 3).map((req) => {
      const stu = getStudent(req.student_id);
      return {
        id: `leave-${req.request_id}`,
        icon: req.status === 'APPROVED' ? CheckCircle : EnvelopeOpen,
        tone: req.status === 'APPROVED' ? 'success' : req.status === 'REJECTED' ? 'danger' : 'warning',
        title: `${req.type} leave (${req.status}) · ${stu?.name || 'Student'}`,
        meta: `${formatDate(req.from_date)} to ${formatDate(req.to_date)}`,
      };
    }),
  ].slice(0, 6);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Institutional Overview"
        subtitle="Real-time summary across students, faculty, academic structure, attendance, and leave requests."
        actions={
          <>
            <Link to="/admin/students">
              <Button variant="secondary" size="sm">Manage Students</Button>
            </Link>
            <Link to="/admin/offerings">
              <Button variant="primary" size="sm">Assign Course Offerings</Button>
            </Link>
          </>
        }
      />

      {/* KPI Row */}
      <div className="stats-grid cols-5">
        <StatCard
          label="Total Students"
          value={totalStudents}
          meta={`${activeStudents} currently active`}
          icon={Student}
        />
        <StatCard
          label="Faculty Members"
          value={totalFaculty}
          meta={`Across ${totalDepartments} departments`}
          icon={ChalkboardTeacher}
          tone="navy"
        />
        <StatCard
          label="Departments"
          value={totalDepartments}
          meta={`${totalPrograms} academic programs`}
          icon={Buildings}
        />
        <StatCard
          label="Active Courses"
          value={totalCourses}
          meta={`${activeEnrollments} active enrollments`}
          icon={BookOpen}
          tone="success"
        />
        <StatCard
          label="Overall Attendance"
          value={`${overallAttendance}%`}
          meta={`${db.ATTENDANCE_RECORDS.length} marked records`}
          icon={GraduationCap}
          tone={overallAttendance >= 75 ? 'success' : 'danger'}
        />
      </div>

      {/* Attention Banner when actionable items exist */}
      {(pendingLeaves.length > 0 || atRiskStudents.length > 0 || unverifiedDocs > 0) && (
        <div className="alert-banner warning">
          <WarningCircle size={18} weight="fill" style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Action items pending:</strong>{' '}
            {pendingLeaves.length} pending leave request(s), {unverifiedDocs} unverified student
            document(s), and {atRiskStudents.length} student(s) currently below their program&apos;s
            minimum attendance threshold.
          </div>
        </div>
      )}

      {/* Charts + Recent Activity */}
      <div className="dashboard-grid-2">
        <Card
          title="Attendance Overview by Department"
          subtitle="Percentage of Present, Late, and Excused records against the 75% benchmark."
          actions={
            <Link to="/admin/attendance" className="link-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              View records <ArrowRight size={13} weight="bold" />
            </Link>
          }
        >
          <AttendanceChart data={deptTrend} xKey="name" dataKey="attendance" threshold={75} height={260} />
        </Card>

        <Card
          title="Recent Activities"
          subtitle="Latest leave updates and attendance audit trail entries."
          actions={
            <Link to="/admin/audit-log" className="link-btn">Audit log</Link>
          }
          compact
        >
          <div className="activity-list" style={{ margin: '-14px -20px' }}>
            {recentActivities.map((act) => {
              const Icon = act.icon;
              return (
                <div key={act.id} className="activity-item">
                  <span className={`activity-icon ${act.tone}`}>
                    <Icon size={16} weight="bold" />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div className="activity-title">{act.title}</div>
                    <div className="activity-meta">{act.meta}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Pending Leaves & Students Below Policy */}
      <div className="dashboard-grid-equal">
        <Card
          title="Pending Leave Requests"
          subtitle={`${pendingLeaves.length} awaiting administrative or faculty review.`}
          actions={
            <Link to="/admin/leaves" className="link-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Manage all <ArrowRight size={13} weight="bold" />
            </Link>
          }
          compact
        >
          {pendingLeaves.length === 0 ? (
            <p className="text-muted" style={{ padding: '12px 0' }}>No pending leave requests.</p>
          ) : (
            <div className="table-scroll" style={{ margin: '-14px -20px' }}>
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
                          <div className="fw-600">{stu?.name || '—'}</div>
                          <div className="mono text-muted" style={{ fontSize: 11.5 }}>{stu?.roll_no}</div>
                        </td>
                        <td><Badge variant="neutral">{req.type}</Badge></td>
                        <td className="tabular" style={{ fontSize: 12.5 }}>
                          {formatDate(req.from_date)} – {formatDate(req.to_date)}
                        </td>
                        <td><Badge status={req.status} dot /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card
          title="Attendance Threshold Alerts"
          subtitle="Students below their assigned ATTENDANCE_POLICY percentage."
          actions={
            <Link to="/admin/policy" className="link-btn">Policies</Link>
          }
          compact
        >
          {atRiskStudents.length === 0 ? (
            <p className="text-muted" style={{ padding: '12px 0' }}>
              All active students meet their program attendance policy.
            </p>
          ) : (
            <div className="table-scroll" style={{ margin: '-14px -20px' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Attended</th>
                    <th>Percentage</th>
                    <th>Required</th>
                  </tr>
                </thead>
                <tbody>
                  {atRiskStudents.slice(0, 5).map(({ student, summary }) => (
                    <tr key={student.student_id}>
                      <td>
                        <div className="fw-600">{student.name}</div>
                        <div className="mono text-muted" style={{ fontSize: 11.5 }}>{student.roll_no}</div>
                      </td>
                      <td className="tabular">{summary.attended} / {summary.total}</td>
                      <td>
                        <Badge variant="danger">{summary.percentage}%</Badge>
                      </td>
                      <td className="tabular text-muted">{summary.minRequired}%</td>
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
