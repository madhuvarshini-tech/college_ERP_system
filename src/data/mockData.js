// Demonstration dataset strictly following the 17 ER diagram entities and exact field names.
// Clearly separated from live API services (src/services/erpApi.js).

export const DEMO_USERS = [
  {
    user_id: 'u-admin-1',
    username: 'admin',
    email: 'admin@campuscore.edu',
    password: 'password123', // Demo-only credential. Replace with Django JWT auth in production.
    role: 'ADMIN',
    display_name: 'Dr. Kavitha Ramanathan',
    title: 'System Administrator',
    department_label: 'Office of Academic Affairs',
    linked_id: null,
  },
  {
    user_id: 'u-faculty-1',
    username: 'faculty',
    email: 'arjun.mehta@campuscore.edu',
    password: 'password123',
    role: 'FACULTY',
    display_name: 'Prof. Arjun Mehta',
    title: 'Associate Professor',
    department_label: 'Computer Science & Engineering',
    linked_id: 1, // faculty_id = 1
  },
  {
    user_id: 'u-student-1',
    username: 'student',
    email: 'ananya.sharma@campuscore.edu',
    password: 'password123',
    role: 'STUDENT',
    display_name: 'Ananya Sharma',
    title: 'BTECH-CSE · Semester 5',
    department_label: 'Computer Science & Engineering',
    linked_id: 1, // student_id = 1
  },
];

export const INITIAL_DB = {
  // 1. DEPARTMENTS (department_id, code, name)
  DEPARTMENTS: [
    { department_id: 1, code: 'CSE', name: 'Computer Science & Engineering' },
    { department_id: 2, code: 'ECE', name: 'Electronics & Communication' },
    { department_id: 3, code: 'ME', name: 'Mechanical Engineering' },
    { department_id: 4, code: 'CA', name: 'Computer Applications' },
  ],

  // 2. PROGRAMS (program_id, department_id, code, duration_sem)
  PROGRAMS: [
    { program_id: 1, department_id: 1, code: 'BTECH-CSE', duration_sem: 8 },
    { program_id: 2, department_id: 2, code: 'BTECH-ECE', duration_sem: 8 },
    { program_id: 3, department_id: 3, code: 'BTECH-ME', duration_sem: 8 },
    { program_id: 4, department_id: 4, code: 'BCA', duration_sem: 6 },
    { program_id: 5, department_id: 4, code: 'MCA', duration_sem: 4 },
  ],

  // 3. SECTIONS (section_id, program_id, batch_year, name)
  SECTIONS: [
    { section_id: 1, program_id: 1, batch_year: 2024, name: 'A' },
    { section_id: 2, program_id: 1, batch_year: 2024, name: 'B' },
    { section_id: 3, program_id: 2, batch_year: 2024, name: 'A' },
    { section_id: 4, program_id: 4, batch_year: 2025, name: 'A' },
    { section_id: 5, program_id: 5, batch_year: 2025, name: 'A' },
  ],

  // 4. STUDENTS (student_id, admission_no, roll_no, name, program_id, section_id, current_semester, status)
  STUDENTS: [
    { student_id: 1, admission_no: 'ADM2024001', roll_no: '24CSE001', name: 'Ananya Sharma', program_id: 1, section_id: 1, current_semester: 5, status: 'ACTIVE' },
    { student_id: 2, admission_no: 'ADM2024002', roll_no: '24CSE002', name: 'Rohan Kulkarni', program_id: 1, section_id: 1, current_semester: 5, status: 'ACTIVE' },
    { student_id: 3, admission_no: 'ADM2024003', roll_no: '24CSE003', name: 'Priya Nair', program_id: 1, section_id: 1, current_semester: 5, status: 'ACTIVE' },
    { student_id: 4, admission_no: 'ADM2024004', roll_no: '24CSE004', name: 'Siddharth Verma', program_id: 1, section_id: 1, current_semester: 5, status: 'ACTIVE' },
    { student_id: 5, admission_no: 'ADM2024005', roll_no: '24CSE005', name: 'Meera Iyer', program_id: 1, section_id: 1, current_semester: 5, status: 'ACTIVE' },
    { student_id: 6, admission_no: 'ADM2024006', roll_no: '24CSE006', name: 'Vikram Reddy', program_id: 1, section_id: 1, current_semester: 5, status: 'ACTIVE' },
    { student_id: 7, admission_no: 'ADM2024007', roll_no: '24CSE007', name: 'Divya Menon', program_id: 1, section_id: 2, current_semester: 5, status: 'ACTIVE' },
    { student_id: 8, admission_no: 'ADM2024008', roll_no: '24CSE008', name: 'Karthik Subramanian', program_id: 1, section_id: 2, current_semester: 5, status: 'ACTIVE' },
    { student_id: 9, admission_no: 'ADM2024009', roll_no: '24ECE001', name: 'Neha Joshi', program_id: 2, section_id: 3, current_semester: 5, status: 'ACTIVE' },
    { student_id: 10, admission_no: 'ADM2024010', roll_no: '24ECE002', name: 'Arnav Desai', program_id: 2, section_id: 3, current_semester: 5, status: 'INACTIVE' },
    { student_id: 11, admission_no: 'ADM2025001', roll_no: '25BCA001', name: 'Tanvi Kapoor', program_id: 4, section_id: 4, current_semester: 3, status: 'ACTIVE' },
    { student_id: 12, admission_no: 'ADM2025002', roll_no: '25MCA001', name: 'Harshvardhan Rao', program_id: 5, section_id: 5, current_semester: 3, status: 'ACTIVE' },
  ],

  // 5. GUARDIANS (guardian_id, student_id, name, relation, phone)
  GUARDIANS: [
    { guardian_id: 1, student_id: 1, name: 'Rajesh Sharma', relation: 'Father', phone: '+91 98450 11201' },
    { guardian_id: 2, student_id: 1, name: 'Sunita Sharma', relation: 'Mother', phone: '+91 98450 11202' },
    { guardian_id: 3, student_id: 2, name: 'Prakash Kulkarni', relation: 'Father', phone: '+91 98450 22310' },
    { guardian_id: 4, student_id: 3, name: 'Lakshmi Nair', relation: 'Mother', phone: '+91 98450 33411' },
    { guardian_id: 5, student_id: 4, name: 'Manoj Verma', relation: 'Father', phone: '+91 98450 44512' },
    { guardian_id: 6, student_id: 5, name: 'Suresh Iyer', relation: 'Father', phone: '+91 98450 55613' },
    { guardian_id: 7, student_id: 6, name: 'Anitha Reddy', relation: 'Mother', phone: '+91 98450 66714' },
    { guardian_id: 8, student_id: 9, name: 'Deepak Joshi', relation: 'Father', phone: '+91 98450 77815' },
  ],

  // 6. STUDENT_DOCUMENTS (doc_id, student_id, doc_type, verified)
  STUDENT_DOCUMENTS: [
    { doc_id: 1, student_id: 1, doc_type: '10th Marks Card', verified: true },
    { doc_id: 2, student_id: 1, doc_type: '12th Marks Card', verified: true },
    { doc_id: 3, student_id: 1, doc_type: 'Government ID Proof', verified: true },
    { doc_id: 4, student_id: 1, doc_type: 'Transfer Certificate', verified: false },
    { doc_id: 5, student_id: 2, doc_type: '10th Marks Card', verified: true },
    { doc_id: 6, student_id: 2, doc_type: '12th Marks Card', verified: false },
    { doc_id: 7, student_id: 3, doc_type: '10th Marks Card', verified: true },
    { doc_id: 8, student_id: 3, doc_type: 'Government ID Proof', verified: true },
    { doc_id: 9, student_id: 4, doc_type: 'Transfer Certificate', verified: false },
    { doc_id: 10, student_id: 5, doc_type: '12th Marks Card', verified: true },
  ],

  // 7. FACULTY (faculty_id, department_id, employee_no, name)
  FACULTY: [
    { faculty_id: 1, department_id: 1, employee_no: 'EMP-CSE-101', name: 'Prof. Arjun Mehta' },
    { faculty_id: 2, department_id: 1, employee_no: 'EMP-CSE-104', name: 'Dr. Shalini Krishnan' },
    { faculty_id: 3, department_id: 1, employee_no: 'EMP-CSE-109', name: 'Prof. Nikhil Bhat' },
    { faculty_id: 4, department_id: 2, employee_no: 'EMP-ECE-201', name: 'Dr. Ramesh Babu' },
    { faculty_id: 5, department_id: 3, employee_no: 'EMP-ME-302', name: 'Prof. Geeta Patil' },
    { faculty_id: 6, department_id: 4, employee_no: 'EMP-CA-401', name: 'Dr. Arvind Swaminathan' },
  ],

  // 8. COURSES (course_id, department_id, code, name, type)
  COURSES: [
    { course_id: 1, department_id: 1, code: 'CS501', name: 'Database Management Systems', type: 'THEORY' },
    { course_id: 2, department_id: 1, code: 'CS502', name: 'Operating Systems', type: 'THEORY' },
    { course_id: 3, department_id: 1, code: 'CS503', name: 'Computer Networks', type: 'THEORY' },
    { course_id: 4, department_id: 1, code: 'CS504L', name: 'DBMS & SQL Laboratory', type: 'LAB' },
    { course_id: 5, department_id: 1, code: 'CS505E', name: 'Web Engineering & React', type: 'ELECTIVE' },
    { course_id: 6, department_id: 2, code: 'EC501', name: 'Digital Signal Processing', type: 'THEORY' },
    { course_id: 7, department_id: 4, code: 'CA301', name: 'Python & Django Applications', type: 'THEORY' },
  ],

  // 9. ACADEMIC_YEARS (academic_year_id, label, start_date, end_date)
  ACADEMIC_YEARS: [
    { academic_year_id: 1, label: '2024–2025', start_date: '2024-08-01', end_date: '2025-05-31' },
    { academic_year_id: 2, label: '2025–2026', start_date: '2025-08-01', end_date: '2026-05-31' },
    { academic_year_id: 3, label: '2026–2027', start_date: '2026-08-03', end_date: '2027-05-28' },
  ],

  // 10. COURSE_OFFERINGS (offering_id, course_id, faculty_id, section_id, academic_year_id, semester)
  COURSE_OFFERINGS: [
    { offering_id: 1, course_id: 1, faculty_id: 1, section_id: 1, academic_year_id: 3, semester: 5 },
    { offering_id: 2, course_id: 4, faculty_id: 1, section_id: 1, academic_year_id: 3, semester: 5 },
    { offering_id: 3, course_id: 2, faculty_id: 2, section_id: 1, academic_year_id: 3, semester: 5 },
    { offering_id: 4, course_id: 3, faculty_id: 3, section_id: 1, academic_year_id: 3, semester: 5 },
    { offering_id: 5, course_id: 5, faculty_id: 1, section_id: 2, academic_year_id: 3, semester: 5 },
    { offering_id: 6, course_id: 6, faculty_id: 4, section_id: 3, academic_year_id: 3, semester: 5 },
    { offering_id: 7, course_id: 7, faculty_id: 6, section_id: 4, academic_year_id: 3, semester: 3 },
  ],

  // 11. ENROLLMENTS (enrollment_id, student_id, offering_id, status)
  ENROLLMENTS: [
    // Section 1 students in offerings 1, 2, 3, 4
    { enrollment_id: 1, student_id: 1, offering_id: 1, status: 'ENROLLED' },
    { enrollment_id: 2, student_id: 1, offering_id: 2, status: 'ENROLLED' },
    { enrollment_id: 3, student_id: 1, offering_id: 3, status: 'ENROLLED' },
    { enrollment_id: 4, student_id: 1, offering_id: 4, status: 'ENROLLED' },

    { enrollment_id: 5, student_id: 2, offering_id: 1, status: 'ENROLLED' },
    { enrollment_id: 6, student_id: 2, offering_id: 2, status: 'ENROLLED' },
    { enrollment_id: 7, student_id: 2, offering_id: 3, status: 'ENROLLED' },
    { enrollment_id: 8, student_id: 2, offering_id: 4, status: 'ENROLLED' },

    { enrollment_id: 9, student_id: 3, offering_id: 1, status: 'ENROLLED' },
    { enrollment_id: 10, student_id: 3, offering_id: 2, status: 'ENROLLED' },
    { enrollment_id: 11, student_id: 3, offering_id: 3, status: 'ENROLLED' },
    { enrollment_id: 12, student_id: 3, offering_id: 4, status: 'ENROLLED' },

    { enrollment_id: 13, student_id: 4, offering_id: 1, status: 'ENROLLED' },
    { enrollment_id: 14, student_id: 4, offering_id: 2, status: 'ENROLLED' },
    { enrollment_id: 15, student_id: 4, offering_id: 3, status: 'ENROLLED' },
    { enrollment_id: 16, student_id: 4, offering_id: 4, status: 'ENROLLED' },

    { enrollment_id: 17, student_id: 5, offering_id: 1, status: 'ENROLLED' },
    { enrollment_id: 18, student_id: 5, offering_id: 2, status: 'ENROLLED' },
    { enrollment_id: 19, student_id: 5, offering_id: 3, status: 'ENROLLED' },

    { enrollment_id: 20, student_id: 6, offering_id: 1, status: 'ENROLLED' },
    { enrollment_id: 21, student_id: 6, offering_id: 2, status: 'ENROLLED' },

    // Section 2 students in offering 5
    { enrollment_id: 22, student_id: 7, offering_id: 5, status: 'ENROLLED' },
    { enrollment_id: 23, student_id: 8, offering_id: 5, status: 'ENROLLED' },

    // ECE & BCA
    { enrollment_id: 24, student_id: 9, offering_id: 6, status: 'ENROLLED' },
    { enrollment_id: 25, student_id: 10, offering_id: 6, status: 'DROPPED' },
    { enrollment_id: 26, student_id: 11, offering_id: 7, status: 'ENROLLED' },
  ],

  // 12. TIMETABLE_SLOTS (slot_id, offering_id, day_of_week, period_no, room)
  TIMETABLE_SLOTS: [
    { slot_id: 1, offering_id: 1, day_of_week: 'MON', period_no: 1, room: 'AB-201' },
    { slot_id: 2, offering_id: 3, day_of_week: 'MON', period_no: 2, room: 'AB-201' },
    { slot_id: 3, offering_id: 2, day_of_week: 'MON', period_no: 5, room: 'LAB-DB1' },
    { slot_id: 4, offering_id: 4, day_of_week: 'TUE', period_no: 1, room: 'AB-204' },
    { slot_id: 5, offering_id: 1, day_of_week: 'TUE', period_no: 3, room: 'AB-201' },
    { slot_id: 6, offering_id: 5, day_of_week: 'TUE', period_no: 4, room: 'AB-305' },
    { slot_id: 7, offering_id: 3, day_of_week: 'WED', period_no: 2, room: 'AB-201' },
    { slot_id: 8, offering_id: 4, day_of_week: 'WED', period_no: 4, room: 'AB-204' },
    { slot_id: 9, offering_id: 1, day_of_week: 'THU', period_no: 1, room: 'AB-201' },
    { slot_id: 10, offering_id: 2, day_of_week: 'THU', period_no: 6, room: 'LAB-DB1' },
    { slot_id: 11, offering_id: 5, day_of_week: 'FRI', period_no: 2, room: 'AB-305' },
    { slot_id: 12, offering_id: 3, day_of_week: 'FRI', period_no: 3, room: 'AB-201' },
    { slot_id: 13, offering_id: 6, day_of_week: 'MON', period_no: 3, room: 'EC-102' },
    { slot_id: 14, offering_id: 7, day_of_week: 'WED', period_no: 1, room: 'CA-105' },
  ],

  // 13. CLASS_SESSIONS (session_id, offering_id, slot_id, session_date, status, qr_token)
  CLASS_SESSIONS: [
    { session_id: 1, offering_id: 1, slot_id: 1, session_date: '2026-12-07', status: 'COMPLETED', qr_token: 'QR-CS501-261207-A1' },
    { session_id: 2, offering_id: 1, slot_id: 5, session_date: '2026-12-08', status: 'COMPLETED', qr_token: 'QR-CS501-261208-B2' },
    { session_id: 3, offering_id: 1, slot_id: 9, session_date: '2026-12-10', status: 'COMPLETED', qr_token: 'QR-CS501-261210-C3' },
    { session_id: 4, offering_id: 1, slot_id: 1, session_date: '2026-12-14', status: 'COMPLETED', qr_token: 'QR-CS501-261214-D4' },
    { session_id: 5, offering_id: 2, slot_id: 3, session_date: '2026-12-07', status: 'COMPLETED', qr_token: 'QR-CS504L-261207-E5' },
    { session_id: 6, offering_id: 2, slot_id: 10, session_date: '2026-12-10', status: 'COMPLETED', qr_token: 'QR-CS504L-261210-F6' },
    { session_id: 7, offering_id: 3, slot_id: 2, session_date: '2026-12-07', status: 'COMPLETED', qr_token: 'QR-CS502-261207-G7' },
    { session_id: 8, offering_id: 3, slot_id: 7, session_date: '2026-12-09', status: 'COMPLETED', qr_token: 'QR-CS502-261209-H8' },
    { session_id: 9, offering_id: 4, slot_id: 4, session_date: '2026-12-08', status: 'COMPLETED', qr_token: 'QR-CS503-261208-J9' },
    { session_id: 10, offering_id: 4, slot_id: 8, session_date: '2026-12-09', status: 'COMPLETED', qr_token: 'QR-CS503-261209-K0' },
    { session_id: 11, offering_id: 1, slot_id: 1, session_date: '2026-12-21', status: 'SCHEDULED', qr_token: 'QR-CS501-261221-LIVE' },
    { session_id: 12, offering_id: 2, slot_id: 3, session_date: '2026-12-21', status: 'SCHEDULED', qr_token: 'QR-CS504L-261221-UP' },
    { session_id: 13, offering_id: 5, slot_id: 6, session_date: '2026-12-22', status: 'SCHEDULED', qr_token: 'QR-CS505E-261222-UP' },
    { session_id: 14, offering_id: 6, slot_id: 13, session_date: '2026-12-14', status: 'COMPLETED', qr_token: 'QR-EC501-261214-Z1' },
  ],

  // 14. ATTENDANCE_RECORDS (record_id, session_id, student_id, status, method, marked_at)
  ATTENDANCE_RECORDS: [
    // Session 1 (CS501, Dec 7)
    { record_id: 1, session_id: 1, student_id: 1, status: 'PRESENT', method: 'QR', marked_at: '2026-12-07T09:04:12' },
    { record_id: 2, session_id: 1, student_id: 2, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-07T09:05:01' },
    { record_id: 3, session_id: 1, student_id: 3, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-07T09:05:03' },
    { record_id: 4, session_id: 1, student_id: 4, status: 'PRESENT', method: 'QR', marked_at: '2026-12-07T09:04:40' },
    { record_id: 5, session_id: 1, student_id: 5, status: 'LATE', method: 'MANUAL', marked_at: '2026-12-07T09:16:22' },
    { record_id: 6, session_id: 1, student_id: 6, status: 'PRESENT', method: 'QR', marked_at: '2026-12-07T09:03:55' },

    // Session 2 (CS501, Dec 8)
    { record_id: 7, session_id: 2, student_id: 1, status: 'PRESENT', method: 'QR', marked_at: '2026-12-08T11:02:14' },
    { record_id: 8, session_id: 2, student_id: 2, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-08T11:06:00' },
    { record_id: 9, session_id: 2, student_id: 3, status: 'PRESENT', method: 'QR', marked_at: '2026-12-08T11:02:30' },
    { record_id: 10, session_id: 2, student_id: 4, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-08T11:05:45' },
    { record_id: 11, session_id: 2, student_id: 5, status: 'PRESENT', method: 'QR', marked_at: '2026-12-08T11:03:18' },
    { record_id: 12, session_id: 2, student_id: 6, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-08T11:06:05' },

    // Session 3 (CS501, Dec 10)
    { record_id: 13, session_id: 3, student_id: 1, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-10T09:05:10' },
    { record_id: 14, session_id: 3, student_id: 2, status: 'PRESENT', method: 'QR', marked_at: '2026-12-10T09:03:02' },
    { record_id: 15, session_id: 3, student_id: 3, status: 'EXCUSED', method: 'LEAVE', marked_at: '2026-12-10T09:00:00' },
    { record_id: 16, session_id: 3, student_id: 4, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-10T09:05:15' },
    { record_id: 17, session_id: 3, student_id: 5, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-10T09:05:18' },
    { record_id: 18, session_id: 3, student_id: 6, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-10T09:05:22' },

    // Session 4 (CS501, Dec 14)
    { record_id: 19, session_id: 4, student_id: 1, status: 'PRESENT', method: 'QR', marked_at: '2026-12-14T09:02:19' },
    { record_id: 20, session_id: 4, student_id: 2, status: 'PRESENT', method: 'QR', marked_at: '2026-12-14T09:02:44' },
    { record_id: 21, session_id: 4, student_id: 3, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-14T09:04:55' },
    { record_id: 22, session_id: 4, student_id: 4, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-14T09:05:00' },
    { record_id: 23, session_id: 4, student_id: 5, status: 'PRESENT', method: 'QR', marked_at: '2026-12-14T09:03:07' },
    { record_id: 24, session_id: 4, student_id: 6, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-14T09:05:08' },

    // Session 5 (CS504L Lab, Dec 7)
    { record_id: 25, session_id: 5, student_id: 1, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-07T13:50:11' },
    { record_id: 26, session_id: 5, student_id: 2, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-07T13:50:15' },
    { record_id: 27, session_id: 5, student_id: 3, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-07T13:50:18' },
    { record_id: 28, session_id: 5, student_id: 4, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-07T13:50:22' },
    { record_id: 29, session_id: 5, student_id: 5, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-07T13:50:26' },
    { record_id: 30, session_id: 5, student_id: 6, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-07T13:50:30' },

    // Session 6 (CS504L Lab, Dec 10)
    { record_id: 31, session_id: 6, student_id: 1, status: 'PRESENT', method: 'QR', marked_at: '2026-12-10T14:43:05' },
    { record_id: 32, session_id: 6, student_id: 2, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-10T14:46:12' },
    { record_id: 33, session_id: 6, student_id: 3, status: 'PRESENT', method: 'QR', marked_at: '2026-12-10T14:43:29' },
    { record_id: 34, session_id: 6, student_id: 4, status: 'LATE', method: 'MANUAL', marked_at: '2026-12-10T14:58:02' },
    { record_id: 35, session_id: 6, student_id: 5, status: 'PRESENT', method: 'QR', marked_at: '2026-12-10T14:44:00' },
    { record_id: 36, session_id: 6, student_id: 6, status: 'PRESENT', method: 'QR', marked_at: '2026-12-10T14:44:15' },

    // Session 7 (CS502, Dec 7)
    { record_id: 37, session_id: 7, student_id: 1, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-07T10:02:00' },
    { record_id: 38, session_id: 7, student_id: 2, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-07T10:02:05' },
    { record_id: 39, session_id: 7, student_id: 3, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-07T10:02:09' },
    { record_id: 40, session_id: 7, student_id: 4, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-07T10:02:13' },

    // Session 8 (CS502, Dec 9)
    { record_id: 41, session_id: 8, student_id: 1, status: 'PRESENT', method: 'QR', marked_at: '2026-12-09T09:58:14' },
    { record_id: 42, session_id: 8, student_id: 2, status: 'PRESENT', method: 'QR', marked_at: '2026-12-09T09:58:28' },
    { record_id: 43, session_id: 8, student_id: 3, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-09T10:00:11' },
    { record_id: 44, session_id: 8, student_id: 4, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-09T10:00:19' },

    // Session 9 (CS503, Dec 8)
    { record_id: 45, session_id: 9, student_id: 1, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-08T09:04:01' },
    { record_id: 46, session_id: 9, student_id: 2, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-08T09:04:05' },
    { record_id: 47, session_id: 9, student_id: 3, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-08T09:04:09' },
    { record_id: 48, session_id: 9, student_id: 4, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-08T09:04:13' },

    // Session 10 (CS503, Dec 9)
    { record_id: 49, session_id: 10, student_id: 1, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-09T12:00:12' },
    { record_id: 50, session_id: 10, student_id: 2, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-09T12:00:16' },
    { record_id: 51, session_id: 10, student_id: 3, status: 'ABSENT', method: 'MANUAL', marked_at: '2026-12-09T12:00:20' },
    { record_id: 52, session_id: 10, student_id: 4, status: 'PRESENT', method: 'MANUAL', marked_at: '2026-12-09T12:00:24' },

    // Session 14 (EC501, Dec 14)
    { record_id: 53, session_id: 14, student_id: 9, status: 'PRESENT', method: 'QR', marked_at: '2026-12-14T11:03:45' },
  ],

  // 15. ATTENDANCE_POLICY (policy_id, program_id, min_percentage, effective_from)
  ATTENDANCE_POLICY: [
    { policy_id: 1, program_id: 1, min_percentage: 75, effective_from: '2026-08-01' },
    { policy_id: 2, program_id: 2, min_percentage: 75, effective_from: '2026-08-01' },
    { policy_id: 3, program_id: 3, min_percentage: 75, effective_from: '2026-08-01' },
    { policy_id: 4, program_id: 4, min_percentage: 80, effective_from: '2026-08-01' },
    { policy_id: 5, program_id: 5, min_percentage: 80, effective_from: '2026-08-01' },
  ],

  // 16. LEAVE_REQUESTS (request_id, student_id, approved_by, type, from_date, to_date, status)
  LEAVE_REQUESTS: [
    { request_id: 1, student_id: 1, approved_by: null, type: 'MEDICAL', from_date: '2026-12-23', to_date: '2026-12-24', status: 'PENDING' },
    { request_id: 2, student_id: 3, approved_by: 1, type: 'MEDICAL', from_date: '2026-12-10', to_date: '2026-12-10', status: 'APPROVED' },
    { request_id: 3, student_id: 4, approved_by: null, type: 'PERSONAL', from_date: '2026-12-28', to_date: '2026-12-29', status: 'PENDING' },
    { request_id: 4, student_id: 2, approved_by: 2, type: 'ACADEMIC', from_date: '2026-12-03', to_date: '2026-12-04', status: 'APPROVED' },
    { request_id: 5, student_id: 6, approved_by: 1, type: 'PERSONAL', from_date: '2026-12-11', to_date: '2026-12-12', status: 'REJECTED' },
    { request_id: 6, student_id: 9, approved_by: null, type: 'EMERGENCY', from_date: '2026-12-22', to_date: '2026-12-23', status: 'PENDING' },
  ],

  // 17. ATTENDANCE_AUDIT_LOG (log_id, record_id, old_status, new_status, changed_at)
  ATTENDANCE_AUDIT_LOG: [
    { log_id: 1, record_id: 15, old_status: 'ABSENT', new_status: 'EXCUSED', changed_at: '2026-12-10T16:20:00' },
    { log_id: 2, record_id: 5, old_status: 'ABSENT', new_status: 'LATE', changed_at: '2026-12-07T10:12:45' },
    { log_id: 3, record_id: 21, old_status: 'ABSENT', new_status: 'PRESENT', changed_at: '2026-12-14T11:30:18' },
    { log_id: 4, record_id: 34, old_status: 'ABSENT', new_status: 'LATE', changed_at: '2026-12-10T15:18:04' },
  ],

  // UI-only optional metadata map so ER table LEAVE_REQUESTS keeps its exact 7 columns
  _leaveNotes: {
    1: 'Scheduled dental procedure with medical certificate attached.',
    2: 'Fever and rest advised by campus clinic.',
    3: 'Family function out of town.',
    4: 'Inter-college hackathon representation.',
    5: 'Travel request during internal assessment week.',
    6: 'Urgent family medical emergency.',
  },

  // Centralised audit entries strictly for Attendance marking & corrections (linked to Departments, Faculty, Admin, Students)
  _systemAuditLogs: [
    {
      audit_id: 'AUD-1001',
      user_id: 'EMP-CSE-101',
      user_name: 'Prof. Arjun Mehta',
      occupation: 'Associate Professor',
      user_role: 'FACULTY',
      department_id: 1,
      action_type: 'Attendance Corrected',
      module: 'Attendance Record',
      affected_record_id: 'REC-21 (Priya Nair · 24CSE003)',
      previous_value: 'ABSENT',
      new_value: 'PRESENT',
      reason: 'Attendance correction — student QR scan delayed',
      status: 'SUCCESS',
      timestamp: '2026-12-14T11:30:18',
    },
    {
      audit_id: 'AUD-1002',
      user_id: 'u-admin-1',
      user_name: 'Dr. Kavitha Ramanathan',
      occupation: 'System Administrator',
      user_role: 'ADMIN',
      department_id: 1,
      action_type: 'Attendance Corrected',
      module: 'Attendance Record',
      affected_record_id: 'REC-28 (Ananya Sharma · 24CSE001)',
      previous_value: 'ABSENT',
      new_value: 'EXCUSED',
      reason: 'University-level symposium official duty',
      status: 'SUCCESS',
      timestamp: '2026-12-13T10:45:00',
    },
    {
      audit_id: 'AUD-1003',
      user_id: 'EMP-CSE-101',
      user_name: 'Prof. Arjun Mehta',
      occupation: 'Associate Professor',
      user_role: 'FACULTY',
      department_id: 1,
      action_type: 'Attendance Corrected',
      module: 'Attendance Record',
      affected_record_id: 'REC-15 (Priya Nair · 24CSE003)',
      previous_value: 'ABSENT',
      new_value: 'EXCUSED',
      reason: 'Approved medical leave applied for Dec 10',
      status: 'SUCCESS',
      timestamp: '2026-12-10T16:20:00',
    },
    {
      audit_id: 'AUD-1004',
      user_id: 'EMP-CSE-101',
      user_name: 'Prof. Arjun Mehta',
      occupation: 'Associate Professor',
      user_role: 'FACULTY',
      department_id: 1,
      action_type: 'Attendance Corrected',
      module: 'Attendance Record',
      affected_record_id: 'REC-34 (Siddharth Verma · 24CSE004)',
      previous_value: 'ABSENT',
      new_value: 'LATE',
      reason: 'Student arrived 10 minutes after lab start',
      status: 'SUCCESS',
      timestamp: '2026-12-10T15:18:04',
    },
    {
      audit_id: 'AUD-1005',
      user_id: 'EMP-ECE-201',
      user_name: 'Dr. Ramesh Babu',
      occupation: 'Professor & HoD',
      user_role: 'FACULTY',
      department_id: 2,
      action_type: 'Attendance Marked',
      module: 'Class Session',
      affected_record_id: 'SESS-14 (EC501)',
      previous_value: 'SCHEDULED',
      new_value: 'COMPLETED',
      reason: 'Completed EC501 class session attendance',
      status: 'SUCCESS',
      timestamp: '2026-12-14T11:05:00',
    },
  ],
};
