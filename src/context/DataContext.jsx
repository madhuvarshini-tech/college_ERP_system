import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { INITIAL_DB } from '../data/mockData';
import { API_CONFIG } from '../services/config';
import { nextId, nowIsoLocal, generateQrToken } from '../utils/formatters';

const DataContext = createContext(null);

function loadDb() {
  try {
    const raw = localStorage.getItem(API_CONFIG.DB_STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_DB);
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.STUDENTS) || !Array.isArray(parsed.DEPARTMENTS)) {
      return structuredClone(INITIAL_DB);
    }
    if (!Array.isArray(parsed._systemAuditLogs) || parsed._systemAuditLogs.length === 0) {
      parsed._systemAuditLogs = structuredClone(INITIAL_DB._systemAuditLogs);
    }
    return parsed;
  } catch {
    return structuredClone(INITIAL_DB);
  }
}

export function DataProvider({ children }) {
  const [db, setDb] = useState(loadDb);

  useEffect(() => {
    try {
      localStorage.setItem(API_CONFIG.DB_STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }, [db]);

  const resolveDeptFromStudent = (state, studentId) => {
    const stu = state.STUDENTS.find((s) => s.student_id === Number(studentId));
    const prog = stu ? state.PROGRAMS.find((p) => p.program_id === stu.program_id) : null;
    return prog?.department_id || null;
  };

  const resolveDeptFromSession = (state, sessionId) => {
    const sess = state.CLASS_SESSIONS.find((s) => s.session_id === Number(sessionId));
    const off = sess ? state.COURSE_OFFERINGS.find((o) => o.offering_id === sess.offering_id) : null;
    const course = off ? state.COURSES.find((c) => c.course_id === off.course_id) : null;
    return course?.department_id || null;
  };

  const appendSystemAudit = useCallback((entry) => {
    setDb((prev) => ({
      ...prev,
      _systemAuditLogs: [
        {
          audit_id: `AUD-${1001 + (prev._systemAuditLogs?.length || 0)}`,
          timestamp: nowIsoLocal(),
          status: 'SUCCESS',
          ...entry,
        },
        ...(prev._systemAuditLogs || []),
      ],
    }));
  }, []);

  const addRecord = useCallback((entity, pkField, payload) => {
    let created = null;
    setDb((prev) => {
      const list = prev[entity] || [];
      const newId = nextId(list, pkField);
      created = { ...payload, [pkField]: newId };
      return { ...prev, [entity]: [...list, created] };
    });
    return created;
  }, []);

  const updateRecord = useCallback((entity, pkField, id, updates) => {
    setDb((prev) => ({
      ...prev,
      [entity]: (prev[entity] || []).map((row) =>
        Number(row[pkField]) === Number(id) ? { ...row, ...updates } : row
      ),
    }));
  }, []);

  const deleteRecord = useCallback((entity, pkField, id) => {
    setDb((prev) => ({
      ...prev,
      [entity]: (prev[entity] || []).filter((row) => Number(row[pkField]) !== Number(id)),
    }));
  }, []);

  const toggleDocumentVerified = useCallback((docId) => {
    setDb((prev) => ({
      ...prev,
      STUDENT_DOCUMENTS: prev.STUDENT_DOCUMENTS.map((doc) =>
        doc.doc_id === Number(docId) ? { ...doc, verified: !doc.verified } : doc
      ),
    }));
  }, []);

  const regenerateSessionQr = useCallback((sessionId) => {
    let newToken = '';
    setDb((prev) => {
      const session = prev.CLASS_SESSIONS.find((s) => s.session_id === Number(sessionId));
      const offering = session
        ? prev.COURSE_OFFERINGS.find((o) => o.offering_id === session.offering_id)
        : null;
      const course = offering
        ? prev.COURSES.find((c) => c.course_id === offering.course_id)
        : null;
      newToken = generateQrToken(course?.code || 'CLS');
      return {
        ...prev,
        CLASS_SESSIONS: prev.CLASS_SESSIONS.map((s) =>
          s.session_id === Number(sessionId) ? { ...s, qr_token: newToken } : s
        ),
      };
    });
    return newToken;
  }, []);

  // Update a single attendance record & automatically append ATTENDANCE_AUDIT_LOG + _systemAuditLogs
  const updateAttendanceStatus = useCallback((recordId, newStatus, meta = {}) => {
    setDb((prev) => {
      const existing = prev.ATTENDANCE_RECORDS.find((r) => r.record_id === Number(recordId));
      if (!existing || existing.status === newStatus) return prev;
      const changedAt = nowIsoLocal();
      const logId = nextId(prev.ATTENDANCE_AUDIT_LOG, 'log_id');
      const logEntry = {
        log_id: logId,
        record_id: existing.record_id,
        old_status: existing.status,
        new_status: newStatus,
        changed_at: changedAt,
      };
      const auditMeta = { ...(prev._auditMeta || {}) };
      auditMeta[logId] = {
        student_id: existing.student_id,
        session_id: existing.session_id,
        changed_by: meta.changedBy || 'System User',
        reason: meta.reason || 'Status updated',
      };
      const deptId = resolveDeptFromSession(prev, existing.session_id) || resolveDeptFromStudent(prev, existing.student_id);
      const sysLogs = [
        {
          audit_id: `AUD-${1001 + (prev._systemAuditLogs?.length || 0)}`,
          user_id: meta.userId || (meta.userRole === 'ADMIN' ? 'u-admin-1' : 'EMP-CSE-101'),
          user_name: meta.changedBy || 'System User',
          user_role: meta.userRole || (String(meta.changedBy || '').includes('Kavitha') ? 'ADMIN' : 'FACULTY'),
          department_id: deptId,
          action_type: 'Attendance Corrected',
          module: 'Attendance',
          affected_record_id: `REC-${existing.record_id}`,
          previous_value: existing.status,
          new_value: newStatus,
          reason: meta.reason || 'Attendance correction',
          status: 'SUCCESS',
          timestamp: changedAt,
        },
        ...(prev._systemAuditLogs || []),
      ];
      return {
        ...prev,
        ATTENDANCE_RECORDS: prev.ATTENDANCE_RECORDS.map((r) =>
          r.record_id === existing.record_id
            ? { ...r, status: newStatus, marked_at: changedAt }
            : r
        ),
        ATTENDANCE_AUDIT_LOG: [logEntry, ...prev.ATTENDANCE_AUDIT_LOG],
        _auditMeta: auditMeta,
        _systemAuditLogs: sysLogs,
      };
    });
  }, []);

  // Bulk save session attendance (insert new records, audit any status modifications)
  const saveSessionAttendance = useCallback((sessionId, entries, method = 'MANUAL', changedBy = 'Faculty Member') => {
    setDb((prev) => {
      const now = nowIsoLocal();
      const records = [...prev.ATTENDANCE_RECORDS];
      const auditLogs = [...prev.ATTENDANCE_AUDIT_LOG];
      const auditMeta = { ...(prev._auditMeta || {}) };
      const sysLogs = [...(prev._systemAuditLogs || [])];
      const deptId = resolveDeptFromSession(prev, sessionId);

      let nextRecId = nextId(records, 'record_id');
      let nextLogId = nextId(auditLogs, 'log_id');

      entries.forEach(({ student_id, status }) => {
        const idx = records.findIndex(
          (r) => r.session_id === Number(sessionId) && r.student_id === Number(student_id)
        );
        if (idx >= 0) {
          const old = records[idx];
          if (old.status !== status) {
            const logId = nextLogId++;
            auditLogs.unshift({
              log_id: logId,
              record_id: old.record_id,
              old_status: old.status,
              new_status: status,
              changed_at: now,
            });
            auditMeta[logId] = {
              student_id: old.student_id,
              session_id: old.session_id,
              changed_by: changedBy,
              reason: 'Updated during session attendance marking',
            };
            sysLogs.unshift({
              audit_id: `AUD-${1001 + sysLogs.length}`,
              user_id: 'EMP-CSE-101',
              user_name: changedBy,
              user_role: 'FACULTY',
              department_id: deptId,
              action_type: 'Attendance Corrected',
              module: 'Attendance',
              affected_record_id: `REC-${old.record_id}`,
              previous_value: old.status,
              new_value: status,
              reason: 'Updated during session attendance marking',
              status: 'SUCCESS',
              timestamp: now,
            });
            records[idx] = { ...old, status, method, marked_at: now };
          }
        } else {
          records.push({
            record_id: nextRecId++,
            session_id: Number(sessionId),
            student_id: Number(student_id),
            status,
            method,
            marked_at: now,
          });
        }
      });

      sysLogs.unshift({
        audit_id: `AUD-${1001 + sysLogs.length}`,
        user_id: 'EMP-CSE-101',
        user_name: changedBy,
        user_role: 'FACULTY',
        department_id: deptId,
        action_type: 'Attendance Marked',
        module: 'Attendance',
        affected_record_id: `SESS-${sessionId}`,
        previous_value: 'SCHEDULED',
        new_value: `COMPLETED (${entries.length} students)`,
        reason: `Marked session attendance via ${method}`,
        status: 'SUCCESS',
        timestamp: now,
      });

      const sessions = prev.CLASS_SESSIONS.map((s) =>
        s.session_id === Number(sessionId) ? { ...s, status: 'COMPLETED' } : s
      );

      return {
        ...prev,
        CLASS_SESSIONS: sessions,
        ATTENDANCE_RECORDS: records,
        ATTENDANCE_AUDIT_LOG: auditLogs,
        _auditMeta: auditMeta,
        _systemAuditLogs: sysLogs,
      };
    });
  }, []);

  // Submit student leave request (keeps LEAVE_REQUESTS ER fields exact; optional UI note in _leaveNotes)
  const submitLeaveRequest = useCallback(({ student_id, type, from_date, to_date, note }) => {
    setDb((prev) => {
      const request_id = nextId(prev.LEAVE_REQUESTS, 'request_id');
      const newReq = {
        request_id,
        student_id: Number(student_id),
        approved_by: null,
        type,
        from_date,
        to_date,
        status: 'PENDING',
      };
      const notes = { ...(prev._leaveNotes || {}) };
      if (note && note.trim()) notes[request_id] = note.trim();
      return {
        ...prev,
        LEAVE_REQUESTS: [newReq, ...prev.LEAVE_REQUESTS],
        _leaveNotes: notes,
      };
    });
  }, []);

  // Approve or reject leave request (sets approved_by FK to FACULTY.faculty_id when provided)
  const reviewLeaveRequest = useCallback((requestId, status, approvedByFacultyId = null, comment = '') => {
    setDb((prev) => {
      const comments = { ...(prev._leaveComments || {}) };
      if (comment && comment.trim()) comments[requestId] = comment.trim();
      return {
        ...prev,
        LEAVE_REQUESTS: prev.LEAVE_REQUESTS.map((req) =>
          req.request_id === Number(requestId)
            ? {
                ...req,
                status,
                approved_by: approvedByFacultyId ? Number(approvedByFacultyId) : req.approved_by,
              }
            : req
        ),
        _leaveComments: comments,
      };
    });
  }, []);

  // Student demo QR check-in (prevents duplicate submissions for the same session)
  const submitStudentQrCheckIn = useCallback((studentId, qrTokenInput) => {
    const cleanToken = String(qrTokenInput || '').trim();
    if (!cleanToken) {
      return { ok: false, message: 'Enter or select a valid session QR token.' };
    }
    const session = db.CLASS_SESSIONS.find(
      (s) => s.qr_token.toLowerCase() === cleanToken.toLowerCase()
    );
    if (!session) {
      return { ok: false, message: 'QR token not recognized for any scheduled class session.' };
    }
    const isEnrolled = db.ENROLLMENTS.some(
      (e) =>
        e.student_id === Number(studentId) &&
        e.offering_id === session.offering_id &&
        e.status === 'ENROLLED'
    );
    if (!isEnrolled) {
      return { ok: false, message: 'You are not enrolled in the course for this QR session.' };
    }
    const alreadyMarked = db.ATTENDANCE_RECORDS.some(
      (r) => r.session_id === session.session_id && r.student_id === Number(studentId)
    );
    if (alreadyMarked) {
      return { ok: false, message: 'Attendance has already been recorded for this session.' };
    }

    setDb((prev) => {
      const record_id = nextId(prev.ATTENDANCE_RECORDS, 'record_id');
      return {
        ...prev,
        ATTENDANCE_RECORDS: [
          ...prev.ATTENDANCE_RECORDS,
          {
            record_id,
            session_id: session.session_id,
            student_id: Number(studentId),
            status: 'PRESENT',
            method: 'QR',
            marked_at: nowIsoLocal(),
          },
        ],
      };
    });
    return {
      ok: true,
      message: `Attendance marked PRESENT via QR for Session #${session.session_id} (${session.session_date}).`,
    };
  }, [db.CLASS_SESSIONS, db.ENROLLMENTS, db.ATTENDANCE_RECORDS]);

  const resetDemoData = useCallback(() => {
    const fresh = structuredClone(INITIAL_DB);
    setDb(fresh);
    localStorage.setItem(API_CONFIG.DB_STORAGE_KEY, JSON.stringify(fresh));
  }, []);

  // Relational lookup helpers
  const helpers = {
    getDept: (id) => db.DEPARTMENTS.find((d) => d.department_id === Number(id)),
    getProgram: (id) => db.PROGRAMS.find((p) => p.program_id === Number(id)),
    getSection: (id) => db.SECTIONS.find((s) => s.section_id === Number(id)),
    getStudent: (id) => db.STUDENTS.find((s) => s.student_id === Number(id)),
    getFaculty: (id) => db.FACULTY.find((f) => f.faculty_id === Number(id)),
    getCourse: (id) => db.COURSES.find((c) => c.course_id === Number(id)),
    getAcademicYear: (id) => db.ACADEMIC_YEARS.find((y) => y.academic_year_id === Number(id)),
    getOffering: (id) => db.COURSE_OFFERINGS.find((o) => o.offering_id === Number(id)),
    getSlot: (id) => db.TIMETABLE_SLOTS.find((t) => t.slot_id === Number(id)),
    getSession: (id) => db.CLASS_SESSIONS.find((s) => s.session_id === Number(id)),
    getRecord: (id) => db.ATTENDANCE_RECORDS.find((r) => r.record_id === Number(id)),
    getLeaveNote: (requestId) => db._leaveNotes?.[requestId] || '',
    getLeaveComment: (requestId) => db._leaveComments?.[requestId] || '',
    getAuditMeta: (logId) => db._auditMeta?.[logId] || null,
  };

  return (
    <DataContext.Provider
      value={{
        db,
        ...helpers,
        addRecord,
        updateRecord,
        deleteRecord,
        toggleDocumentVerified,
        regenerateSessionQr,
        updateAttendanceStatus,
        saveSessionAttendance,
        submitLeaveRequest,
        reviewLeaveRequest,
        submitStudentQrCheckIn,
        appendSystemAudit,
        resetDemoData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
