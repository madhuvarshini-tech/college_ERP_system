import React, { useMemo, useState } from 'react';
import { Target, WarningCircle, CheckCircle } from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import ProgressBar from '../../components/common/ProgressBar';
import AttendanceChart from '../../components/dashboard/AttendanceChart';
import Tabs from '../../components/common/Tabs';
import { ATTENDANCE_STATUSES } from '../../data/schemaMeta';
import {
  getStudentAttendanceSummary,
  getCourseAttendanceBreakdown,
  getAttendanceTone,
} from '../../utils/attendance';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function StudentAttendancePage() {
  const { user } = useAuth();
  const { db, getSession, getOffering, getCourse } = useData();
  const studentId = user?.linked_id;

  const [activeTab, setActiveTab] = useState('overview');
  const [statusFilter, setStatusFilter] = useState('');
  const [targetPct, setTargetPct] = useState(85);

  const summary = useMemo(() => getStudentAttendanceSummary(db, studentId), [db, studentId]);
  const breakdown = useMemo(() => getCourseAttendanceBreakdown(db, studentId), [db, studentId]);

  const history = useMemo(() => {
    return db.ATTENDANCE_RECORDS.filter((r) => r.student_id === studentId)
      .map((r) => {
        const sess = getSession(r.session_id);
        const off = sess ? getOffering(sess.offering_id) : null;
        const course = off ? getCourse(off.course_id) : null;
        return {
          ...r,
          session_date: sess?.session_date || '',
          course_code: course?.code || '—',
          course_name: course?.name || '—',
        };
      })
      .filter((r) => !statusFilter || r.status === statusFilter);
  }, [db, studentId, statusFilter, getSession, getOffering, getCourse]);

  // Exact Attendance Goal Predictor calculation
  const goalStats = useMemo(() => {
    const { attended, total, percentage } = summary;
    const target = Number(targetPct) / 100;
    if (total === 0) {
      return { needed: 0, projected: 0, achieved: false, impossible: false };
    }
    if (percentage >= targetPct) {
      const canMiss = Math.max(0, Math.floor(attended / target - total));
      return { needed: 0, canMiss, projected: percentage, achieved: true, impossible: false };
    }
    if (target >= 1) {
      return {
        needed: null,
        canMiss: 0,
        projected: percentage,
        achieved: false,
        impossible: attended < total,
      };
    }
    const needed = Math.max(0, Math.ceil((target * total - attended) / (1 - target)));
    const projected = Math.round(((attended + needed) / (total + needed)) * 100);
    return { needed, canMiss: 0, projected, achieved: false, impossible: false };
  }, [summary, targetPct]);

  const chartData = breakdown.map((b) => ({
    name: b.course_code,
    fullName: b.course_name,
    attendance: b.percentage,
    records: b.total,
  }));

  const columns = [
    { key: 'session_date', header: 'Session Date', sortable: true, render: (r) => <span className="tabular">{formatDate(r.session_date)}</span> },
    {
      key: 'course_name',
      header: 'Course',
      sortable: true,
      render: (r) => (
        <div>
          <div className="fw-600">{r.course_name}</div>
          <div className="mono text-muted" style={{ fontSize: 11.5 }}>{r.course_code}</div>
        </div>
      ),
    },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <Badge status={r.status} dot /> },
    { key: 'method', header: 'Method', sortable: true, render: (r) => <Badge status={r.method} /> },
    { key: 'marked_at', header: 'Marked At', sortable: true, render: (r) => <span className="tabular text-muted">{formatDateTime(r.marked_at)}</span> },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Smart Attendance Tracker"
        subtitle={`Overall percentage, subject-wise breakdown, and attendance goal predictor against the ${summary.minRequired}% minimum policy.`}
      />

      {summary.isBelowPolicy && (
        <div className="alert-banner danger">
          <WarningCircle size={18} weight="fill" style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            <strong>Policy Warning:</strong> Your overall attendance ({summary.percentage}%) is below
            the required {summary.minRequired}% threshold.
          </span>
        </div>
      )}

      <div className="stats-grid">
        <StatCard
          label="Overall Percentage"
          value={`${summary.percentage}%`}
          meta={`Policy minimum: ${summary.minRequired}%`}
          tone={getAttendanceTone(summary.percentage, summary.minRequired)}
        />
        <StatCard label="Present" value={summary.present} meta="On-time sessions" tone="success" />
        <StatCard label="Late / Excused" value={summary.late + summary.excused} meta={`${summary.late} late · ${summary.excused} excused`} tone="warning" />
        <StatCard label="Absent" value={summary.absent} meta={`Out of ${summary.total} sessions`} tone="danger" />
      </div>

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'overview', label: 'Attendance & History', icon: CheckCircle },
          { id: 'predictor', label: 'Attendance Goal Predictor', icon: Target },
        ]}
      />

      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="dashboard-grid-equal">
            <Card title="Course-Wise Attendance Chart" subtitle="Comparison against required minimum percentage.">
              <AttendanceChart data={chartData} xKey="name" dataKey="attendance" threshold={summary.minRequired} height={240} />
            </Card>

            <Card title="Subject Breakdown" compact>
              <div className="table-scroll" style={{ margin: '-14px -20px' }}>
                <table className="data-table">
                  <thead>
                    <tr><th>Course</th><th>Attended</th><th style={{ width: 140 }}>Rate</th><th>Policy</th></tr>
                  </thead>
                  <tbody>
                    {breakdown.map((b) => (
                      <tr key={b.offering_id}>
                        <td>
                          <div className="mono fw-600">{b.course_code}</div>
                          <div className="text-muted" style={{ fontSize: 11.5 }}>{b.course_name}</div>
                        </td>
                        <td className="tabular">{b.present + b.late + b.excused} / {b.total}</td>
                        <td><ProgressBar value={b.percentage} tone={getAttendanceTone(b.percentage, b.minRequired)} /></td>
                        <td>
                          <Badge variant={b.isBelowPolicy ? 'danger' : 'success'}>
                            {b.isBelowPolicy ? 'Low' : 'Safe'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          <DataTable
            data={history}
            columns={columns}
            rowKey="record_id"
            searchKeys={['course_code', 'course_name', 'status', 'method']}
            searchPlaceholder="Search attendance history..."
            defaultSortKey="session_date"
            defaultSortDir="desc"
            filters={[
              { key: 'status', label: 'All Statuses', value: statusFilter, onChange: setStatusFilter, options: ATTENDANCE_STATUSES },
            ]}
          />
        </div>
      )}

      {activeTab === 'predictor' && (
        <div className="dashboard-grid-equal">
          <Card title="Attendance Goal Predictor" subtitle="Calculate consecutive classes needed to reach your target percentage.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <label htmlFor="target-slider" className="form-label">Target Attendance Percentage</label>
                  <Badge variant="navy">{targetPct}%</Badge>
                </div>
                <input
                  id="target-slider"
                  type="range"
                  min={65}
                  max={95}
                  step={1}
                  value={targetPct}
                  onChange={(e) => setTargetPct(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--royal-600)' }}
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  {[75, 80, 85, 90, 95].map((preset) => (
                    <Button
                      key={preset}
                      variant={targetPct === preset ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => setTargetPct(preset)}
                    >
                      {preset}%
                    </Button>
                  ))}
                </div>
              </div>

              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">Current Attendance</span>
                  <span className="detail-value fw-700">{summary.attended} / {summary.total} ({summary.percentage}%)</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Target Requirement</span>
                  <span className="detail-value fw-700">{targetPct}%</span>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Prediction Result" subtitle="Based on your current ATTENDANCE_RECORDS count">
            {goalStats.achieved ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="alert-banner success">
                  <CheckCircle size={18} weight="fill" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>
                    <strong>Target Already Achieved!</strong> Your current attendance ({summary.percentage}%)
                    already meets or exceeds {targetPct}%.
                  </span>
                </div>
                <p className="text-secondary">
                  Buffer remaining: You can miss up to <strong>{goalStats.canMiss}</strong> upcoming
                  class(es) while staying at or above {targetPct}%.
                </p>
              </div>
            ) : goalStats.impossible ? (
              <div className="alert-banner warning">
                <span>100% attendance is not mathematically reachable because you have prior absences.</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-label">Consecutive Classes Needed</span>
                    <span className="detail-value fw-700 text-royal" style={{ fontSize: 22 }}>
                      {goalStats.needed} classes
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Projected Attendance</span>
                    <span className="detail-value fw-700 text-success" style={{ fontSize: 22 }}>
                      {goalStats.projected}%
                    </span>
                  </div>
                </div>
                <p className="text-muted" style={{ fontSize: 13 }}>
                  Attending the next <strong>{goalStats.needed}</strong> scheduled sessions consecutively
                  will bring your record to {summary.attended + goalStats.needed} /{' '}
                  {summary.total + goalStats.needed} ({goalStats.projected}%).
                </p>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
