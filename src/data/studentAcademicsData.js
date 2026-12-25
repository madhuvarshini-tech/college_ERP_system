// Student-scoped academic portal supplement (keyed by student_id and offering_id)
// Keeps the 17 core ER entities in mockData.js exact while providing Previous, Current,
// and Upcoming semester details for frontend demonstration.

export const STUDENT_ACADEMIC_DATA = {
  // Student #1: Ananya Sharma (BTECH-CSE, Semester 5)
  1: {
    previousSemesters: [
      {
        semester: 4,
        academic_year: '2025–2026',
        sgpa: 8.85,
        attendance_percentage: 89,
        status: 'PASS',
        subjects: [
          { code: 'CS401', name: 'Design & Analysis of Algorithms', credits: 4, internal: 36, external: 52, total: 88, grade: 'A+', result: 'PASS' },
          { code: 'CS402', name: 'Computer Organization & Architecture', credits: 4, internal: 34, external: 48, total: 82, grade: 'A', result: 'PASS' },
          { code: 'CS403', name: 'Theory of Computation', credits: 3, internal: 33, external: 46, total: 79, grade: 'A', result: 'PASS' },
          { code: 'CS404', name: 'Software Engineering', credits: 3, internal: 37, external: 53, total: 90, grade: 'O', result: 'PASS' },
          { code: 'CS405L', name: 'Algorithms Laboratory', credits: 2, internal: 38, external: 55, total: 93, grade: 'O', result: 'PASS' },
        ],
      },
      {
        semester: 3,
        academic_year: '2025–2026',
        sgpa: 8.62,
        attendance_percentage: 86,
        status: 'PASS',
        subjects: [
          { code: 'CS301', name: 'Data Structures', credits: 4, internal: 35, external: 50, total: 85, grade: 'A+', result: 'PASS' },
          { code: 'CS302', name: 'Discrete Mathematics', credits: 4, internal: 32, external: 45, total: 77, grade: 'B+', result: 'PASS' },
          { code: 'CS303', name: 'Object-Oriented Programming', credits: 3, internal: 36, external: 51, total: 87, grade: 'A+', result: 'PASS' },
          { code: 'CS304', name: 'Digital Logic Design', credits: 3, internal: 31, external: 44, total: 75, grade: 'B+', result: 'PASS' },
          { code: 'CS305L', name: 'Data Structures Laboratory', credits: 2, internal: 39, external: 54, total: 93, grade: 'O', result: 'PASS' },
        ],
      },
      {
        semester: 2,
        academic_year: '2024–2025',
        sgpa: 8.40,
        attendance_percentage: 91,
        status: 'PASS',
        subjects: [
          { code: 'MA201', name: 'Engineering Mathematics II', credits: 4, internal: 34, external: 47, total: 81, grade: 'A', result: 'PASS' },
          { code: 'PH201', name: 'Applied Physics', credits: 3, internal: 33, external: 45, total: 78, grade: 'A', result: 'PASS' },
          { code: 'CS201', name: 'Programming in C', credits: 4, internal: 37, external: 51, total: 88, grade: 'A+', result: 'PASS' },
          { code: 'EE201', name: 'Basic Electrical Engineering', credits: 3, internal: 30, external: 43, total: 73, grade: 'B+', result: 'PASS' },
        ],
      },
      {
        semester: 1,
        academic_year: '2024–2025',
        sgpa: 8.25,
        attendance_percentage: 88,
        status: 'PASS',
        subjects: [
          { code: 'MA101', name: 'Engineering Mathematics I', credits: 4, internal: 32, external: 46, total: 78, grade: 'A', result: 'PASS' },
          { code: 'CH101', name: 'Engineering Chemistry', credits: 3, internal: 31, external: 44, total: 75, grade: 'B+', result: 'PASS' },
          { code: 'EN101', name: 'Technical Communication', credits: 3, internal: 36, external: 50, total: 86, grade: 'A+', result: 'PASS' },
          { code: 'ME101', name: 'Engineering Graphics', credits: 3, internal: 34, external: 47, total: 81, grade: 'A', result: 'PASS' },
        ],
      },
    ],

    // Keyed by COURSE_OFFERINGS.offering_id
    currentOfferingsMeta: {
      1: { credits: 4, internal_marks: 36, max_internal: 40 },
      2: { credits: 2, internal_marks: 38, max_internal: 40 },
      3: { credits: 4, internal_marks: 33, max_internal: 40 },
      4: { credits: 4, internal_marks: 35, max_internal: 40 },
    },

    upcomingExams: [
      { id: 1, exam: 'Internal Assessment II', code: 'CS501', subject: 'Database Management Systems', date: '2026-12-28', time: '09:30 AM – 11:00 AM', marks: '40 Marks' },
      { id: 2, exam: 'Internal Assessment II', code: 'CS502', subject: 'Operating Systems', date: '2026-12-29', time: '09:30 AM – 11:00 AM', marks: '40 Marks' },
      { id: 3, exam: 'Internal Assessment II', code: 'CS503', subject: 'Computer Networks', date: '2026-12-30', time: '09:30 AM – 11:00 AM', marks: '40 Marks' },
      { id: 4, exam: 'Practical Evaluation', code: 'CS504L', subject: 'DBMS & SQL Laboratory', date: '2027-01-04', time: '02:00 PM – 04:30 PM', marks: '50 Marks' },
    ],

    assignmentsAndAnnouncements: [
      { id: 1, title: 'CS501 · Normalization & B+ Tree Assignment', kind: 'Assignment', due: '2026-12-26', status: 'Submitted' },
      { id: 2, title: 'CS502 · CPU Scheduling Simulation Lab Record', kind: 'Assignment', due: '2026-12-30', status: 'Pending' },
      { id: 3, title: 'Internal Assessment II Hall Tickets Available at Dept. Office', kind: 'Announcement', due: '2026-12-24', status: 'Notice' },
    ],

    upcomingSemester: {
      semester: 6,
      expected_academic_year: '2026–2027 (Even)',
      expected_start_date: '2027-01-18',
      registration_status: 'OPEN',
      subjects: [
        { code: 'CS601', name: 'Compiler Design', credits: 4, faculty: 'Dr. Shalini Krishnan' },
        { code: 'CS602', name: 'Machine Learning', credits: 4, faculty: 'Prof. Arjun Mehta' },
        { code: 'CS603', name: 'Cloud Computing Architecture', credits: 3, faculty: null }, // Not yet announced
        { code: 'CS604E', name: 'Information Security (Elective)', credits: 3, faculty: null },
        { code: 'CS605L', name: 'Machine Learning Laboratory', credits: 2, faculty: 'Prof. Arjun Mehta' },
      ],
      notifications: [
        { id: 1, title: 'Semester 6 Elective Preference Window', detail: 'Submit your elective preference before 10 Jan 2027.', tone: 'info' },
        { id: 2, title: 'Faculty Allocation in Progress', detail: 'Remaining course allocations for CS603 and CS604E will be published shortly.', tone: 'warning' },
      ],
    },
  },
};
