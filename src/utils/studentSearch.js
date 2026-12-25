import { CALENDAR_EVENTS } from '../data/studentPortalData';
import { STUDENT_ACADEMIC_DATA } from '../data/studentAcademicsData';
import { DAY_LABELS, PERIOD_TIMES, PROGRAM_TITLES } from '../data/schemaMeta';
import { getStudentAttendanceSummary, getCourseAttendanceBreakdown } from './attendance';
import { formatDate } from './formatters';

export const SUGGESTED_SEARCHES = [
  'Show my attendance',
  'What is my next class?',
  'When is my exam?',
  'Check my leave status',
  'Show my courses',
  'Who is my faculty?',
  'My academic details',
];

const STOP_WORDS = new Set([
  'show', 'me', 'my', 'what', 'is', 'the', 'when', 'who', 'where', 'are', 'in', 'for', 'check', 'view', 'open', 'get', 'tell', 'about', 'to', 'a', 'an', 'of',
]);

export function normalizeSearchTokens(query) {
  return String(query || '')
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t && !STOP_WORDS.has(t));
}

export function buildStudentSearchIndex({ db, studentId, notifications = [] }) {
  const student = db.STUDENTS.find((s) => s.student_id === Number(studentId));
  if (!student) return [];

  const program = db.PROGRAMS.find((p) => p.program_id === student.program_id);
  const section = db.SECTIONS.find((s) => s.section_id === student.section_id);
  const dept = program ? db.DEPARTMENTS.find((d) => d.department_id === program.department_id) : null;
  const attSummary = getStudentAttendanceSummary(db, studentId);
  const courseBreakdown = getCourseAttendanceBreakdown(db, studentId);
  const academicSupplement = STUDENT_ACADEMIC_DATA[studentId] || null;

  const items = [];

  // 1. Student Information
  items.push(
    {
      id: 'stu-profile',
      category: 'Student Information',
      title: `My Profile — ${student.name}`,
      description: `ID #${student.student_id} · Reg: ${student.roll_no} · Admn: ${student.admission_no}`,
      keywords: `profile student id register number admission ${student.name} ${student.roll_no} ${student.admission_no} personal`,
      to: '/student/profile',
    },
    {
      id: 'stu-dept',
      category: 'Student Information',
      title: `${dept?.name || 'Department'} · ${program?.code || ''}`,
      description: `${program ? PROGRAM_TITLES[program.code] || program.code : ''} · Semester ${student.current_semester} · Section ${section?.name || ''}`,
      keywords: `department programme program semester section batch ${dept?.code || ''} ${dept?.name || ''} ${program?.code || ''}`,
      to: '/student/profile',
    },
    {
      id: 'stu-guardians',
      category: 'Student Information',
      title: 'My Guardians',
      description: `${db.GUARDIANS.filter((g) => g.student_id === studentId).length} guardian contact(s) on file`,
      keywords: 'guardian father mother parent phone contact',
      to: '/student/guardians',
    },
    {
      id: 'stu-docs',
      category: 'Student Information',
      title: 'My Documents',
      description: `${db.STUDENT_DOCUMENTS.filter((d) => d.student_id === studentId).length} document(s) & verification status`,
      keywords: 'documents marks card certificate verified id proof',
      to: '/student/documents',
    }
  );

  // 2. Academic Information
  items.push(
    {
      id: 'acad-current',
      category: 'Academic Information',
      title: `Academic Details — Semester ${student.current_semester} (Current)`,
      description: 'Ongoing semester subjects, internal marks, examinations, and attendance',
      keywords: 'academic details current semester ongoing marks',
      to: '/student/academics?tab=current',
    },
    {
      id: 'acad-prev',
      category: 'Academic Information',
      title: 'Previous Semesters & CGPA / SGPA',
      description: 'View completed semester grades, SGPA, and overall CGPA',
      keywords: 'previous semester results grades sgpa cgpa marksheet',
      to: '/student/academics?tab=previous',
    },
    {
      id: 'acad-upcoming',
      category: 'Academic Information',
      title: `Upcoming Semester (Semester ${student.current_semester + 1})`,
      description: 'Expected start date, registration status, and upcoming subjects',
      keywords: 'upcoming next semester registration syllabus',
      to: '/student/academics?tab=upcoming',
    },
    {
      id: 'acad-courses',
      category: 'Academic Information',
      title: `My Courses (${courseBreakdown.length} Enrolled)`,
      description: 'View all enrolled courses, credits, and assigned faculty members',
      keywords: 'courses subjects enrolled faculty details credits',
      to: '/student/courses',
    }
  );

  courseBreakdown.forEach((c) => {
    items.push({
      id: `course-${c.offering_id}`,
      category: 'Academic Information',
      title: `${c.course_code} — ${c.course_name}`,
      description: `Faculty: ${c.faculty_name} · Attendance: ${c.percentage}%`,
      keywords: `course subject faculty teacher professor ${c.course_code} ${c.course_name} ${c.faculty_name}`,
      to: '/student/courses',
    });
  });

  // 3. Attendance
  items.push(
    {
      id: 'att-overall',
      category: 'Attendance',
      title: `Overall Attendance: ${attSummary.percentage}%`,
      description: `${attSummary.attended} attended of ${attSummary.total} classes (Min policy: ${attSummary.minRequired}%)`,
      keywords: 'overall attendance percentage present absent classes policy',
      to: '/student/attendance',
    },
    {
      id: 'att-goal',
      category: 'Attendance',
      title: 'Attendance Goal Predictor',
      description: 'Calculate consecutive classes needed to reach your target percentage',
      keywords: 'attendance goal predictor target calculate consecutive',
      to: '/student/attendance',
    },
    {
      id: 'att-history',
      category: 'Attendance',
      title: 'Attendance History',
      description: 'Chronological class-by-class attendance records and QR check-ins',
      keywords: 'attendance history records log qr check in',
      to: '/student/attendance-history',
    }
  );

  // 4. Timetable
  const enrolledOfferingIds = new Set(
    db.ENROLLMENTS.filter((e) => e.student_id === studentId && e.status === 'ENROLLED').map(
      (e) => e.offering_id
    )
  );
  const mySlots = db.TIMETABLE_SLOTS.filter((s) => enrolledOfferingIds.has(s.offering_id));

  const dayKeys = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const todayIdx = new Date().getDay();
  const todayKey = dayKeys[todayIdx] === 'SUN' ? 'MON' : dayKeys[todayIdx];
  const tomorrowKey = dayKeys[(todayIdx + 1) % 7] === 'SUN' ? 'MON' : dayKeys[(todayIdx + 1) % 7];

  const todayFirst = mySlots
    .filter((s) => s.day_of_week === todayKey)
    .sort((a, b) => a.period_no - b.period_no)[0];
  const nextOff = todayFirst ? db.COURSE_OFFERINGS.find((o) => o.offering_id === todayFirst.offering_id) : null;
  const nextCourse = nextOff ? db.COURSES.find((c) => c.course_id === nextOff.course_id) : null;
  const nextFac = nextOff ? db.FACULTY.find((f) => f.faculty_id === nextOff.faculty_id) : null;

  items.push(
    {
      id: 'tt-next',
      category: 'Timetable',
      title: nextCourse
        ? `Next Class (${DAY_LABELS[todayKey]}): ${nextCourse.code} — ${nextCourse.name}`
        : `Today's Timetable (${DAY_LABELS[todayKey]})`,
      description: nextCourse
        ? `${PERIOD_TIMES[todayFirst.period_no]} · Room ${todayFirst.room} · ${nextFac?.name || 'TBA'}`
        : 'View scheduled classes for today',
      keywords: `next class today timetable schedule period classroom room ${nextCourse?.name || ''} ${nextFac?.name || ''}`,
      to: '/student/timetable',
    },
    {
      id: 'tt-tomorrow',
      category: 'Timetable',
      title: `Tomorrow's Timetable (${DAY_LABELS[tomorrowKey]})`,
      description: `${mySlots.filter((s) => s.day_of_week === tomorrowKey).length} class(es) scheduled`,
      keywords: `tomorrow timetable schedule ${DAY_LABELS[tomorrowKey]}`,
      to: '/student/timetable',
    },
    {
      id: 'tt-weekly',
      category: 'Timetable',
      title: 'Weekly Timetable (Monday – Saturday)',
      description: `All ${mySlots.length} scheduled lecture and laboratory slots`,
      keywords: 'weekly timetable schedule monday tuesday wednesday thursday friday saturday',
      to: '/student/timetable',
    }
  );

  mySlots.forEach((slot) => {
    const off = db.COURSE_OFFERINGS.find((o) => o.offering_id === slot.offering_id);
    const course = off ? db.COURSES.find((c) => c.course_id === off.course_id) : null;
    const fac = off ? db.FACULTY.find((f) => f.faculty_id === off.faculty_id) : null;
    items.push({
      id: `slot-${slot.slot_id}`,
      category: 'Timetable',
      title: `${DAY_LABELS[slot.day_of_week]} P${slot.period_no}: ${course?.code || ''} ${course?.name || ''}`,
      description: `${PERIOD_TIMES[slot.period_no]} · Room ${slot.room} · ${fac?.name || 'TBA'}`,
      keywords: `timetable class room ${slot.room} ${course?.code || ''} ${course?.name || ''} ${fac?.name || ''} ${DAY_LABELS[slot.day_of_week]}`,
      to: '/student/timetable',
    });
  });

  // 5. Leave Applications
  const myLeaves = db.LEAVE_REQUESTS.filter((l) => l.student_id === studentId);
  items.push(
    {
      id: 'leave-apply',
      category: 'Leave Applications',
      title: 'Apply for Leave',
      description: 'Submit a new medical, personal, academic, or emergency leave request',
      keywords: 'apply leave application submit request form',
      to: '/student/apply-leave',
    },
    {
      id: 'leave-status',
      category: 'Leave Applications',
      title: `My Leave Status (${myLeaves.length} Request${myLeaves.length === 1 ? '' : 's'})`,
      description: `${myLeaves.filter((l) => l.status === 'PENDING').length} pending · ${myLeaves.filter((l) => l.status === 'APPROVED').length} approved · ${myLeaves.filter((l) => l.status === 'REJECTED').length} rejected`,
      keywords: 'leave status pending approved rejected requests',
      to: '/student/leaves',
    }
  );

  myLeaves.forEach((l) => {
    items.push({
      id: `leave-req-${l.request_id}`,
      category: 'Leave Applications',
      title: `${l.type} Leave (#${l.request_id}) — ${l.status}`,
      description: `${formatDate(l.from_date)} to ${formatDate(l.to_date)}`,
      keywords: `leave ${l.type} ${l.status} pending approved rejected`,
      to: '/student/leaves',
    });
  });

  // 6. Academic Calendar & Exams
  if (academicSupplement?.upcomingExams) {
    academicSupplement.upcomingExams.forEach((ex) => {
      items.push({
        id: `exam-${ex.id}`,
        category: 'Academic Calendar',
        title: `${ex.exam}: ${ex.code} — ${ex.subject}`,
        description: `${formatDate(ex.date)} · ${ex.time} · ${ex.marks}`,
        keywords: `exam examination test assessment date marks ${ex.exam} ${ex.code} ${ex.subject}`,
        to: '/student/academics?tab=current',
      });
    });
  }

  CALENDAR_EVENTS.forEach((ev) => {
    items.push({
      id: `cal-${ev.id}`,
      category: 'Academic Calendar',
      title: `${ev.title}`,
      description: `${formatDate(ev.date)} · ${ev.category} · ${ev.detail}`,
      keywords: `calendar holiday exam assessment event function assignment ${ev.category} ${ev.title} ${ev.detail}`,
      to: '/student/calendar',
    });
  });

  // 7. Notifications
  notifications.forEach((n) => {
    items.push({
      id: `notif-${n.id}`,
      category: 'Notifications',
      title: n.title,
      description: `${n.category} · ${n.message}`,
      keywords: `notification announcement alert update ${n.category} ${n.title} ${n.message}`,
      to: '/student/notifications',
    });
  });

  return items;
}

export function searchStudentItems(items, query) {
  const raw = String(query || '').trim().toLowerCase();
  if (!raw) return [];

  const tokens = normalizeSearchTokens(raw);
  const terms = tokens.length > 0 ? tokens : [raw];

  return items
    .map((item) => {
      const titleLower = item.title.toLowerCase();
      const descLower = item.description.toLowerCase();
      const kwLower = item.keywords.toLowerCase();
      const catLower = item.category.toLowerCase();
      const haystack = `${titleLower} ${descLower} ${kwLower} ${catLower}`;

      let score = 0;
      let matchedAll = true;

      for (const term of terms) {
        if (!haystack.includes(term)) {
          matchedAll = false;
          break;
        }
        if (titleLower.includes(term)) score += 10;
        if (catLower.includes(term)) score += 5;
        if (kwLower.includes(term)) score += 4;
        if (descLower.includes(term)) score += 2;
      }

      if (!matchedAll) return null;
      return { ...item, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
}
