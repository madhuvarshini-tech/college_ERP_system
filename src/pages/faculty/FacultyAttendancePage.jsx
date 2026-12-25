import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FloppyDisk } from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { usePermissions } from '../../context/PermissionContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import { formatDate, getInitials } from '../../utils/formatters';

export default function FacultyAttendancePage() {
  const { user, role } = useAuth();
  const { db, getCourse, getSection, getStudent, saveSessionAttendance } = useData();
  const { hasPermission } = usePermissions();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const canMarkAttendance = hasPermission(role, 'attendanceManagement', 'create');

  const myOfferings = useMemo(
    () => db.COURSE_OFFERINGS.filter((o) => o.faculty_id === user?.linked_id),
    [db.COURSE_OFFERINGS, user]
  );
  const myOfferingIds = useMemo(() => new Set(myOfferings.map((o) => o.offering_id)), [myOfferings]);

  const mySessions = useMemo(
    () =>
      db.CLASS_SESSIONS.filter((s) => myOfferingIds.has(s.offering_id)).sort((a, b) =>
        b.session_date.localeCompare(a.session_date)
      ),
    [db.CLASS_SESSIONS, myOfferingIds]
  );

  const initialSessionId = searchParams.get('session') || String(mySessions[0]?.session_id || '');
  const [selectedSessionId, setSelectedSessionId] = useState(initialSessionId);
  const [draft, setDraft] = useState({});

  const activeSession = mySessions.find((s) => String(s.session_id) === String(selectedSessionId)) || mySessions[0];
  const activeOffering = activeSession ? myOfferings.find((o) => o.offering_id === activeSession.offering_id) : null;
  const activeCourse = activeOffering ? getCourse(activeOffering.course_id) : null;
  const activeSection = activeOffering ? getSection(activeOffering.section_id) : null;

  const enrolledStudents = useMemo(() => {
    if (!activeOffering) return [];
    return db.ENROLLMENTS.filter(
      (e) => e.offering_id === activeOffering.offering_id && e.status === 'ENROLLED'
    )
      .map((e) => getStudent(e.student_id))
      .filter(Boolean)
      .sort((a, b) => a.roll_no.localeCompare(b.roll_no));
  }, [db.ENROLLMENTS, activeOffering, getStudent]);

  useEffect(() => {
    if (!activeSession) return;
    const nextDraft = {};
    enrolledStudents.forEach((stu) => {
      const existing = db.ATTENDANCE_RECORDS.find(
        (r) => r.session_id === activeSession.session_id && r.student_id === stu.student_id
      );
      nextDraft[stu.student_id] = existing ? existing.status : 'PRESENT';
    });
    setDraft(nextDraft);
  }, [activeSession, enrolledStudents, db.ATTENDANCE_RECORDS]);

  const setAllStatus = (status) => {
    const updated = {};
    enrolledStudents.forEach((stu) => {
      updated[stu.student_id] = status;
    });
    setDraft(updated);
  };

  const handleSave = () => {
    if (!canMarkAttendance) {
      toast.error('Permission Denied', 'Administrator has disabled attendance marking for Faculty.');
      return;
    }
    if (!activeSession) return;
    const entries = enrolledStudents.map((stu) => ({
      student_id: stu.student_id,
      status: draft[stu.student_id] || 'PRESENT',
    }));
    saveSessionAttendance(
      activeSession.session_id,
      entries,
      'MANUAL',
      user?.display_name || 'Faculty Member'
    );
    toast.success(
      'Attendance saved',
      `${entries.length} students recorded manually for ${activeCourse?.code} (${formatDate(activeSession.session_date)}).`
    );
  };

  const summary = useMemo(() => {
    const vals = enrolledStudents.map((s) => draft[s.student_id] || 'PRESENT');
    return {
      total: vals.length,
      present: vals.filter((v) => v === 'PRESENT').length,
      absent: vals.filter((v) => v === 'ABSENT').length,
      late: vals.filter((v) => v === 'LATE').length,
      excused: vals.filter((v) => v === 'EXCUSED').length,
    };
  }, [enrolledStudents, draft]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Manual Attendance Management"
        subtitle="Select an assigned class session to mark student attendance manually."
        actions={
          <Button variant="primary" icon={FloppyDisk} onClick={handleSave} disabled={!activeSession || enrolledStudents.length === 0}>
            Save Attendance
          </Button>
        }
      />

      {/* Session Selector Card */}
      <Card>
        <div className="form-grid cols-3" style={{ alignItems: 'end' }}>
          <div className="form-field span-2">
            <label htmlFor="session-select" className="form-label">Select Assigned Class Session</label>
            <select
              id="session-select"
              className="form-select"
              value={activeSession ? String(activeSession.session_id) : ''}
              onChange={(e) => setSelectedSessionId(e.target.value)}
            >
              {mySessions.map((s) => {
                const off = myOfferings.find((o) => o.offering_id === s.offering_id);
                const c = off ? getCourse(off.course_id) : null;
                const sec = off ? getSection(off.section_id) : null;
                return (
                  <option key={s.session_id} value={String(s.session_id)}>
                    {formatDate(s.session_date)} · {c?.code} — {c?.name} (Sec {sec?.name}) [{s.status}]
                  </option>
                );
              })}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end' }}>
            {activeSession && <Badge status={activeSession.status} dot />}
            <Badge variant="navy">{summary.total} enrolled</Badge>
          </div>
        </div>
      </Card>

      <Card
        title={`${activeCourse?.code || ''} — ${activeCourse?.name || 'Class Roster'}`}
        subtitle={
          activeSession
            ? `${formatDate(activeSession.session_date)} · Section ${activeSection?.name || '—'} · Present: ${summary.present}, Absent: ${summary.absent}, Late: ${summary.late}, Excused: ${summary.excused}`
            : ''
        }
        actions={
          <div className="row-actions">
            <Button variant="secondary" size="sm" onClick={() => setAllStatus('PRESENT')}>Mark All Present</Button>
            <Button variant="danger-outline" size="sm" onClick={() => setAllStatus('ABSENT')}>Mark All Absent</Button>
          </div>
        }
        compact
      >
        {enrolledStudents.length === 0 ? (
          <p className="text-muted" style={{ padding: '16px 0' }}>
            No students are currently enrolled in this course offering.
          </p>
        ) : (
          <div className="table-scroll" style={{ margin: '-14px -20px' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student</th>
                  <th>Admission No</th>
                  <th style={{ width: 320 }}>Attendance Status</th>
                </tr>
              </thead>
              <tbody>
                {enrolledStudents.map((stu) => {
                  const status = draft[stu.student_id] || 'PRESENT';
                  return (
                    <tr key={stu.student_id}>
                      <td className="mono fw-600">{stu.roll_no}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className="avatar royal">{getInitials(stu.name)}</span>
                          <span className="fw-600">{stu.name}</span>
                        </div>
                      </td>
                      <td className="mono text-muted">{stu.admission_no}</td>
                      <td>
                        <div className="attendance-pill-group" role="group" aria-label={`Attendance for ${stu.name}`}>
                          {['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              className={`attendance-pill ${
                                status === opt ? `active-${opt.toLowerCase()}` : ''
                              }`}
                              onClick={() => setDraft((prev) => ({ ...prev, [stu.student_id]: opt }))}
                            >
                              {opt.charAt(0) + opt.slice(1).toLowerCase()}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
