// Exact schema metadata reflecting the uploaded "College ERP - Students & Attendance ER Diagram"
// (17 entities, exact PK/FK and attribute names)

export const ER_ENTITIES = {
  DEPARTMENTS: ['department_id', 'code', 'name'],
  PROGRAMS: ['program_id', 'department_id', 'code', 'duration_sem'],
  SECTIONS: ['section_id', 'program_id', 'batch_year', 'name'],
  STUDENTS: ['student_id', 'admission_no', 'roll_no', 'name', 'program_id', 'section_id', 'current_semester', 'status'],
  GUARDIANS: ['guardian_id', 'student_id', 'name', 'relation', 'phone'],
  STUDENT_DOCUMENTS: ['doc_id', 'student_id', 'doc_type', 'verified'],
  FACULTY: ['faculty_id', 'department_id', 'employee_no', 'name'],
  COURSES: ['course_id', 'department_id', 'code', 'name', 'type'],
  ACADEMIC_YEARS: ['academic_year_id', 'label', 'start_date', 'end_date'],
  COURSE_OFFERINGS: ['offering_id', 'course_id', 'faculty_id', 'section_id', 'academic_year_id', 'semester'],
  ENROLLMENTS: ['enrollment_id', 'student_id', 'offering_id', 'status'],
  TIMETABLE_SLOTS: ['slot_id', 'offering_id', 'day_of_week', 'period_no', 'room'],
  CLASS_SESSIONS: ['session_id', 'offering_id', 'slot_id', 'session_date', 'status', 'qr_token'],
  ATTENDANCE_RECORDS: ['record_id', 'session_id', 'student_id', 'status', 'method', 'marked_at'],
  ATTENDANCE_POLICY: ['policy_id', 'program_id', 'min_percentage', 'effective_from'],
  LEAVE_REQUESTS: ['request_id', 'student_id', 'approved_by', 'type', 'from_date', 'to_date', 'status'],
  ATTENDANCE_AUDIT_LOG: ['log_id', 'record_id', 'old_status', 'new_status', 'changed_at'],
};

export const DAYS_OF_WEEK = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export const DAY_LABELS = {
  MON: 'Monday',
  TUE: 'Tuesday',
  WED: 'Wednesday',
  THU: 'Thursday',
  FRI: 'Friday',
  SAT: 'Saturday',
};

export const PERIOD_TIMES = {
  1: '09:00 – 09:50',
  2: '09:55 – 10:45',
  3: '11:00 – 11:50',
  4: '11:55 – 12:45',
  5: '13:45 – 14:35',
  6: '14:40 – 15:30',
  7: '15:35 – 16:25',
};

// Display-only friendly titles mapped from exact PROGRAMS.code (keeps PROGRAMS ER table exact)
export const PROGRAM_TITLES = {
  'BTECH-CSE': 'B.Tech Computer Science & Engineering',
  'BTECH-ECE': 'B.Tech Electronics & Communication',
  'BTECH-ME': 'B.Tech Mechanical Engineering',
  'BCA': 'Bachelor of Computer Applications',
  'MCA': 'Master of Computer Applications',
};

export const STUDENT_STATUSES = ['ACTIVE', 'INACTIVE', 'GRADUATED', 'SUSPENDED'];
export const COURSE_TYPES = ['THEORY', 'LAB', 'ELECTIVE'];
export const ENROLLMENT_STATUSES = ['ENROLLED', 'DROPPED', 'COMPLETED'];
export const SESSION_STATUSES = ['SCHEDULED', 'COMPLETED', 'CANCELLED'];
export const ATTENDANCE_STATUSES = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'];
export const ATTENDANCE_METHODS = ['MANUAL', 'QR', 'LEAVE'];
export const LEAVE_TYPES = ['MEDICAL', 'PERSONAL', 'ACADEMIC', 'EMERGENCY'];
export const LEAVE_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'];
export const DOC_TYPES = [
  '10th Marks Card',
  '12th Marks Card',
  'Transfer Certificate',
  'Government ID Proof',
  'Passport Photograph',
  'Migration Certificate',
];
export const GUARDIAN_RELATIONS = ['Father', 'Mother', 'Legal Guardian', 'Sibling'];

export const STATUS_BADGE_MAP = {
  ACTIVE: 'success',
  INACTIVE: 'neutral',
  GRADUATED: 'info',
  SUSPENDED: 'danger',

  ENROLLED: 'success',
  COMPLETED: 'info',
  DROPPED: 'danger',

  SCHEDULED: 'info',
  CANCELLED: 'neutral',

  PRESENT: 'success',
  ABSENT: 'danger',
  LATE: 'warning',
  EXCUSED: 'info',

  PENDING: 'warning',
  APPROVED: 'success',
  REJECTED: 'danger',

  VERIFIED: 'success',
  UNVERIFIED: 'warning',

  THEORY: 'info',
  LAB: 'success',
  ELECTIVE: 'warning',

  MANUAL: 'neutral',
  QR: 'navy',
  LEAVE: 'info',
};

export const ROLES = {
  ADMIN: 'ADMIN',
  FACULTY: 'FACULTY',
  STUDENT: 'STUDENT',
};

export const ROLE_LABELS = {
  ADMIN: 'Administrator',
  FACULTY: 'Faculty Member',
  STUDENT: 'Student',
};
