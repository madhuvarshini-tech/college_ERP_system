import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import AppLayout from '../components/layout/AppLayout';

// Landing & Role Logins
import RoleSelection from '../pages/RoleSelection';
import StudentLogin from '../pages/auth/StudentLogin';
import FacultyLogin from '../pages/auth/FacultyLogin';
import AdminLogin from '../pages/auth/AdminLogin';
import UnauthorizedPage from '../pages/common/UnauthorizedPage';
import NotFoundPage from '../pages/common/NotFoundPage';

// Admin pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import StudentsPage from '../pages/admin/StudentsPage';
import FacultyPage from '../pages/admin/FacultyPage';
import GuardiansPage from '../pages/admin/GuardiansPage';
import AdminStudentDocumentsPage from '../pages/admin/StudentDocumentsPage';
import DepartmentsPage from '../pages/admin/DepartmentsPage';
import ProgramsPage from '../pages/admin/ProgramsPage';
import SectionsPage from '../pages/admin/SectionsPage';
import CoursesPage from '../pages/admin/CoursesPage';
import CourseOfferingsPage from '../pages/admin/CourseOfferingsPage';
import AcademicYearsPage from '../pages/admin/AcademicYearsPage';
import EnrollmentsPage from '../pages/admin/EnrollmentsPage';
import TimetablePage from '../pages/admin/TimetablePage';
import ClassSessionsPage from '../pages/admin/ClassSessionsPage';
import AttendancePolicyPage from '../pages/admin/AttendancePolicyPage';
import AdminAttendancePage from '../pages/admin/AdminAttendancePage';
import AdminLeavePage from '../pages/admin/AdminLeavePage';
import AuditLogPage from '../pages/admin/AuditLogPage';
import UsersPage from '../pages/admin/UsersPage';
import RolePermissionsPage from '../pages/admin/RolePermissionsPage';
import SystemSettingsPage from '../pages/admin/SystemSettingsPage';

// Faculty pages
import FacultyDashboard from '../pages/faculty/FacultyDashboard';
import FacultyProfilePage from '../pages/faculty/FacultyProfilePage';
import FacultyCoursesPage from '../pages/faculty/FacultyCoursesPage';
import FacultySectionsPage from '../pages/faculty/FacultySectionsPage';
import FacultyTimetablePage from '../pages/faculty/FacultyTimetablePage';
import FacultySessionsPage from '../pages/faculty/FacultySessionsPage';
import FacultyAttendancePage from '../pages/faculty/FacultyAttendancePage';
import FacultyRecordsPage from '../pages/faculty/FacultyRecordsPage';
import FacultyCorrectionsPage from '../pages/faculty/FacultyCorrectionsPage';
import FacultyStudentOverviewPage from '../pages/faculty/FacultyStudentOverviewPage';
import FacultyLeavePage from '../pages/faculty/FacultyLeavePage';
import FacultyHistoryPage from '../pages/faculty/FacultyHistoryPage';

// Student pages
import StudentDashboard from '../pages/student/StudentDashboard';
import StudentProfilePage from '../pages/student/StudentProfilePage';
import StudentAcademicsPage from '../pages/student/StudentAcademicsPage';
import StudentGuardiansPage from '../pages/student/StudentGuardiansPage';
import StudentDocumentsPage from '../pages/student/StudentDocumentsPage';
import StudentCoursesPage from '../pages/student/StudentCoursesPage';
import StudentTimetablePage from '../pages/student/StudentTimetablePage';
import StudentAttendancePage from '../pages/student/StudentAttendancePage';
import StudentAttendanceHistoryPage from '../pages/student/StudentAttendanceHistoryPage';
import StudentApplyLeavePage from '../pages/student/StudentApplyLeavePage';
import StudentLeavePage from '../pages/student/StudentLeavePage';
import StudentCalendarPage from '../pages/student/StudentCalendarPage';
import StudentNotificationsPage from '../pages/student/StudentNotificationsPage';
import StudentHelpPage from '../pages/student/StudentHelpPage';

export default function AppRoutes() {
  const { isAuthenticated, role, getHomeRoute } = useAuth();

  return (
    <Routes>
      {/* Role Selection Landing Page */}
      <Route path="/" element={<RoleSelection />} />

      {/* Three Separate Role Login Pages */}
      <Route path="/student-login" element={<StudentLogin />} />
      <Route path="/faculty-login" element={<FacultyLogin />} />
      <Route path="/admin-login" element={<AdminLogin />} />
      <Route
        path="/login"
        element={<Navigate to={isAuthenticated ? getHomeRoute(role) : '/'} replace />}
      />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Administrator Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="students" element={<StudentsPage />} />
        <Route path="faculty" element={<FacultyPage />} />
        <Route path="guardians" element={<GuardiansPage />} />
        <Route path="documents" element={<AdminStudentDocumentsPage />} />
        <Route path="departments" element={<DepartmentsPage />} />
        <Route path="programs" element={<ProgramsPage />} />
        <Route path="sections" element={<SectionsPage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="offerings" element={<CourseOfferingsPage />} />
        <Route path="academic-years" element={<AcademicYearsPage />} />
        <Route path="enrollments" element={<EnrollmentsPage />} />
        <Route path="timetable" element={<TimetablePage />} />
        <Route path="sessions" element={<ClassSessionsPage />} />
        <Route path="policy" element={<AttendancePolicyPage />} />
        <Route path="attendance" element={<AdminAttendancePage />} />
        <Route path="leaves" element={<AdminLeavePage />} />
        <Route path="audit-log" element={<AuditLogPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="permissions" element={<RolePermissionsPage />} />
        <Route path="settings" element={<SystemSettingsPage />} />
      </Route>

      {/* Faculty Member Routes */}
      <Route
        path="/faculty"
        element={
          <ProtectedRoute allowedRoles={['FACULTY']}>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/faculty/dashboard" replace />} />
        <Route path="dashboard" element={<FacultyDashboard />} />
        <Route path="profile" element={<FacultyProfilePage />} />
        <Route
          path="courses"
          element={
            <ProtectedRoute allowedRoles={['FACULTY']} permissionModule="courseManagement">
              <FacultyCoursesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="sections"
          element={
            <ProtectedRoute allowedRoles={['FACULTY']} permissionModule="studentManagement">
              <FacultySectionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="timetable"
          element={
            <ProtectedRoute allowedRoles={['FACULTY']} permissionModule="timetableManagement">
              <FacultyTimetablePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="sessions"
          element={
            <ProtectedRoute allowedRoles={['FACULTY']} permissionModule="attendanceManagement">
              <FacultySessionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="attendance"
          element={
            <ProtectedRoute allowedRoles={['FACULTY']} permissionModule="attendanceManagement">
              <FacultyAttendancePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="records"
          element={
            <ProtectedRoute allowedRoles={['FACULTY']} permissionModule="attendanceManagement">
              <FacultyRecordsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="corrections"
          element={
            <ProtectedRoute allowedRoles={['FACULTY']} permissionModule="attendanceCorrections">
              <FacultyCorrectionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="student-overview"
          element={
            <ProtectedRoute allowedRoles={['FACULTY']} permissionModule="studentManagement">
              <FacultyStudentOverviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="leaves"
          element={
            <ProtectedRoute allowedRoles={['FACULTY']} permissionModule="leaveManagement">
              <FacultyLeavePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="history"
          element={
            <ProtectedRoute allowedRoles={['FACULTY']} permissionModule="auditLog">
              <FacultyHistoryPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Student Routes (Strictly Read-Only for institutional data) */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['STUDENT']}>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/student/dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="profile" element={<StudentProfilePage />} />
        <Route path="academics" element={<StudentAcademicsPage />} />
        <Route path="guardians" element={<StudentGuardiansPage />} />
        <Route path="documents" element={<StudentDocumentsPage />} />
        <Route
          path="courses"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']} permissionModule="courseManagement">
              <StudentCoursesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="timetable"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']} permissionModule="timetableManagement">
              <StudentTimetablePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="attendance"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']} permissionModule="attendanceManagement">
              <StudentAttendancePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="attendance-history"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']} permissionModule="attendanceManagement">
              <StudentAttendanceHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="apply-leave"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']} permissionModule="leaveManagement" permissionAction="create">
              <StudentApplyLeavePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="leaves"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']} permissionModule="leaveManagement">
              <StudentLeavePage />
            </ProtectedRoute>
          }
        />
        <Route path="calendar" element={<StudentCalendarPage />} />
        <Route path="notifications" element={<StudentNotificationsPage />} />
        <Route path="help" element={<StudentHelpPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
