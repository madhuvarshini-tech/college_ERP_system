// Student Portal Calendar Events, Notifications, and Rule-Based Help Assistant Knowledge Base

export const CALENDAR_EVENTS = [
  { id: 1, date: '2026-12-21', title: 'Regular Classes & Lab Sessions', category: 'Academic Event', detail: 'Normal academic timetable in effect across all departments.' },
  { id: 2, date: '2026-12-24', title: 'IA-II Hall Ticket Release', category: 'Examination', detail: 'Download or collect Internal Assessment II hall tickets from the department office.' },
  { id: 3, date: '2026-12-25', title: 'Christmas Holiday', category: 'Holiday', detail: 'College closed on account of Christmas.' },
  { id: 4, date: '2026-12-26', title: 'CS501 Normalization Assignment Due', category: 'Assignment', detail: 'Submit B+ Tree & 3NF normalization assignment to Prof. Arjun Mehta.' },
  { id: 5, date: '2026-12-28', title: 'Internal Assessment II Begins', category: 'Internal Assessment', detail: 'IA-II starts with CS501 Database Management Systems (09:30 AM – 11:00 AM).' },
  { id: 6, date: '2026-12-29', title: 'CS502 Operating Systems IA-II', category: 'Internal Assessment', detail: 'Internal Assessment II for Operating Systems (09:30 AM – 11:00 AM).' },
  { id: 7, date: '2026-12-30', title: 'CS503 Computer Networks IA-II', category: 'Internal Assessment', detail: 'Internal Assessment II for Computer Networks & CS502 Lab Record due.' },
  { id: 8, date: '2027-01-01', title: 'New Year Holiday', category: 'Holiday', detail: 'College closed for New Year Day.' },
  { id: 9, date: '2027-01-04', title: 'CS504L DBMS Practical Evaluation', category: 'Examination', detail: 'Lab practical evaluation in LAB-DB1 (02:00 PM – 04:30 PM).' },
  { id: 10, date: '2027-01-10', title: 'Semester 6 Elective Preference Deadline', category: 'Academic Event', detail: 'Final date to submit Semester 6 elective course preferences.' },
  { id: 11, date: '2027-01-14', title: 'Annual Technical Symposium', category: 'College Function', detail: 'Department project expo and technical paper presentations.' },
  { id: 12, date: '2027-01-18', title: 'Semester 6 Classes Commence', category: 'Academic Event', detail: 'Expected commencement of Even Semester 2026–2027.' },
];

export const INITIAL_STUDENT_NOTIFICATIONS = [
  {
    id: 'n1',
    category: 'Attendance',
    title: 'Attendance Standing: 80% Overall',
    message: 'Your current attendance meets the 75% minimum policy for BTECH-CSE.',
    date: '2026-12-21',
    read: false,
  },
  {
    id: 'n2',
    category: 'Leave',
    title: 'Medical Leave Request Pending Review',
    message: 'Your medical leave request (23 Dec – 24 Dec 2026) is awaiting faculty/admin review.',
    date: '2026-12-20',
    read: false,
  },
  {
    id: 'n3',
    category: 'Exams',
    title: 'Internal Assessment II Schedule Published',
    message: 'IA-II examinations run from 28 Dec to 30 Dec 2026. Check Academic Details for subjects.',
    date: '2026-12-19',
    read: false,
  },
  {
    id: 'n4',
    category: 'Timetable',
    title: 'CS504L Lab Session Scheduled Today',
    message: 'DBMS & SQL Laboratory is scheduled in LAB-DB1 at Period 5 (01:45 PM).',
    date: '2026-12-21',
    read: true,
  },
  {
    id: 'n5',
    category: 'Events',
    title: 'Annual Technical Symposium — 14 Jan 2027',
    message: 'Registrations are open for paper presentations and project demos.',
    date: '2026-12-16',
    read: true,
  },
];

export const HELP_TOPICS = [
  {
    key: 'attendance',
    question: 'How is my attendance percentage calculated?',
    keywords: ['attendance', 'percent', 'percentage', 'goal', 'predictor', 'qr', 'policy'],
    answer:
      'Your attendance percentage is calculated from ATTENDANCE_RECORDS as (Attended Classes / Total Classes) × 100. Use the Attendance Goal Predictor on the Attendance page to see how many consecutive classes you need to reach your target.',
    route: '/student/attendance',
    linkLabel: 'Open Attendance',
  },
  {
    key: 'timetable',
    question: 'Where can I view my weekly or today’s timetable?',
    keywords: ['timetable', 'schedule', 'class', 'period', 'room', 'today'],
    answer:
      'Open Timetable from the sidebar to switch between your Weekly Timetable (Monday–Saturday) and Today’s Schedule, including room numbers and faculty names.',
    route: '/student/timetable',
    linkLabel: 'Open Timetable',
  },
  {
    key: 'leave',
    question: 'How do I apply for leave and track approval?',
    keywords: ['leave', 'apply', 'medical', 'status', 'approve', 'reject'],
    answer:
      'Go to Leave Applications, click Apply for Leave, select the leave type, from/to dates, and reason. You can track Pending, Approved, or Rejected status with the timeline on that page.',
    route: '/student/leaves',
    linkLabel: 'Open Leave Applications',
  },
  {
    key: 'academics',
    question: 'Where are my previous semester marks, SGPA, and CGPA?',
    keywords: ['academic', 'sgpa', 'cgpa', 'marks', 'grade', 'result', 'exam', 'semester'],
    answer:
      'Open Academic Details from the sidebar and select Previous Semesters for SGPA/CGPA and subject marks, Current Semester for ongoing assessments, or Upcoming Semester for next term updates.',
    route: '/student/academics',
    linkLabel: 'Open Academic Details',
  },
  {
    key: 'notifications',
    question: 'How do I manage notifications and calendar events?',
    keywords: ['notification', 'calendar', 'holiday', 'event', 'alert', 'unread'],
    answer:
      'Visit Notifications to filter alerts and mark them as read, or open Academic Calendar to inspect holidays, exam dates, and college functions.',
    route: '/student/notifications',
    linkLabel: 'Open Notifications',
  },
];
