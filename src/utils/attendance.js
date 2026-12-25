// Attendance computation helpers honoring ATTENDANCE_POLICY per program

export function countAttended(status) {
  return status === 'PRESENT' || status === 'LATE' || status === 'EXCUSED';
}

export function calcPercentage(records) {
  if (!records || records.length === 0) return 0;
  const attended = records.filter((r) => countAttended(r.status)).length;
  return Math.round((attended / records.length) * 100);
}

export function getStudentAttendanceSummary(db, studentId) {
  const records = db.ATTENDANCE_RECORDS.filter((r) => r.student_id === Number(studentId));
  const total = records.length;
  const present = records.filter((r) => r.status === 'PRESENT').length;
  const late = records.filter((r) => r.status === 'LATE').length;
  const excused = records.filter((r) => r.status === 'EXCUSED').length;
  const absent = records.filter((r) => r.status === 'ABSENT').length;
  const attended = present + late + excused;
  const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;

  const student = db.STUDENTS.find((s) => s.student_id === Number(studentId));
  const policy = student
    ? db.ATTENDANCE_POLICY.find((p) => p.program_id === student.program_id)
    : null;
  const minRequired = policy ? Number(policy.min_percentage) : 75;

  return {
    total,
    present,
    late,
    excused,
    absent,
    attended,
    percentage,
    minRequired,
    isBelowPolicy: total > 0 && percentage < minRequired,
    isWarning: total > 0 && percentage >= minRequired && percentage < minRequired + 5,
  };
}

export function getCourseAttendanceBreakdown(db, studentId) {
  const enrollments = db.ENROLLMENTS.filter(
    (e) => e.student_id === Number(studentId) && e.status === 'ENROLLED'
  );
  const student = db.STUDENTS.find((s) => s.student_id === Number(studentId));
  const policy = student
    ? db.ATTENDANCE_POLICY.find((p) => p.program_id === student.program_id)
    : null;
  const minRequired = policy ? Number(policy.min_percentage) : 75;

  return enrollments.map((enr) => {
    const offering = db.COURSE_OFFERINGS.find((o) => o.offering_id === enr.offering_id);
    const course = offering ? db.COURSES.find((c) => c.course_id === offering.course_id) : null;
    const faculty = offering ? db.FACULTY.find((f) => f.faculty_id === offering.faculty_id) : null;
    const sessionIds = new Set(
      db.CLASS_SESSIONS.filter((s) => s.offering_id === enr.offering_id).map((s) => s.session_id)
    );
    const records = db.ATTENDANCE_RECORDS.filter(
      (r) => r.student_id === Number(studentId) && sessionIds.has(r.session_id)
    );
    const total = records.length;
    const present = records.filter((r) => r.status === 'PRESENT').length;
    const late = records.filter((r) => r.status === 'LATE').length;
    const excused = records.filter((r) => r.status === 'EXCUSED').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;
    const percentage = total > 0 ? Math.round(((present + late + excused) / total) * 100) : 0;

    return {
      offering_id: enr.offering_id,
      course_code: course?.code || '—',
      course_name: course?.name || 'Unknown Course',
      course_type: course?.type || 'THEORY',
      faculty_name: faculty?.name || 'TBA',
      semester: offering?.semester || '—',
      total,
      present,
      late,
      excused,
      absent,
      percentage,
      minRequired,
      isBelowPolicy: total > 0 && percentage < minRequired,
    };
  });
}

export function getAttendanceTone(percentage, minRequired = 75) {
  if (percentage < minRequired) return 'danger';
  if (percentage < minRequired + 8) return 'warning';
  return 'success';
}

export function getDepartmentAttendanceTrend(db) {
  return db.DEPARTMENTS.map((dept) => {
    const progIds = new Set(
      db.PROGRAMS.filter((p) => p.department_id === dept.department_id).map((p) => p.program_id)
    );
    const stuIds = new Set(
      db.STUDENTS.filter((s) => progIds.has(s.program_id)).map((s) => s.student_id)
    );
    const records = db.ATTENDANCE_RECORDS.filter((r) => stuIds.has(r.student_id));
    const percentage = records.length > 0 ? calcPercentage(records) : 0;
    return {
      name: dept.code,
      fullName: dept.name,
      attendance: percentage,
      records: records.length,
    };
  });
}

export function getSessionDateTrend(db) {
  const byDate = new Map();
  db.CLASS_SESSIONS.filter((s) => s.status === 'COMPLETED').forEach((sess) => {
    const recs = db.ATTENDANCE_RECORDS.filter((r) => r.session_id === sess.session_id);
    if (recs.length === 0) return;
    const entry = byDate.get(sess.session_date) || { date: sess.session_date, present: 0, absent: 0 };
    recs.forEach((r) => {
      if (countAttended(r.status)) entry.present += 1;
      else entry.absent += 1;
    });
    byDate.set(sess.session_date, entry);
  });

  return Array.from(byDate.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => {
      const total = d.present + d.absent;
      return {
        label: d.date.slice(5),
        date: d.date,
        present: d.present,
        absent: d.absent,
        percentage: total > 0 ? Math.round((d.present / total) * 100) : 0,
      };
    });
}
