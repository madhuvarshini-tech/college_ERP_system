# CampusCore ERP — Smart Student & Attendance Management System

React.js + JavaScript frontend built directly from the **College ERP – Students & Attendance ER Diagram** (17 entities) and prepared for future **Django REST Framework + MySQL** integration.

## Demo Accounts (Mock Mode Only)

> **Security note:** Mock authentication is for frontend demonstration only and is not production security. Switch `VITE_USE_MOCK_API=false` in `.env` when connecting your Django REST Framework backend.

| Role | Username | Email | Password |
|---|---|---|---|
| Administrator | `admin` | `admin@campuscore.edu` | `password123` |
| Faculty Member | `faculty` | `arjun.mehta@campuscore.edu` | `password123` |
| Student | `student` | `ananya.sharma@campuscore.edu` | `password123` |

## 17 ER Diagram Entities Implemented

All mock models, forms, tables, and DRF service wrappers use the exact entity and attribute names:

`DEPARTMENTS`, `PROGRAMS`, `SECTIONS`, `STUDENTS`, `GUARDIANS`, `STUDENT_DOCUMENTS`, `FACULTY`, `COURSES`, `ACADEMIC_YEARS`, `COURSE_OFFERINGS`, `ENROLLMENTS`, `TIMETABLE_SLOTS`, `CLASS_SESSIONS`, `ATTENDANCE_RECORDS`, `ATTENDANCE_POLICY`, `LEAVE_REQUESTS`, `ATTENDANCE_AUDIT_LOG`.

> Optional student leave reason notes are stored in a separate UI-only `_leaveNotes` map so `LEAVE_REQUESTS` preserves its exact 7 ER columns (`request_id`, `student_id`, `approved_by`, `type`, `from_date`, `to_date`, `status`).

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## Connecting to Django REST Framework

1. Copy `.env.example` to `.env`.
2. Set `VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1` (your DRF server).
3. Set `VITE_USE_MOCK_API=false`.
4. All REST wrappers are located in `src/services/erpApi.js` and auth endpoints in `src/services/authService.js`, powered by the Axios JWT client in `src/services/apiClient.js`.
