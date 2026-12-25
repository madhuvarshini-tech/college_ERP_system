import apiClient from './apiClient';

// Django REST Framework service wrappers for all 17 ER diagram entities.
// Keep API communication strictly separated from UI components.
// When VITE_USE_MOCK_API=false, DataContext / pages can call these directly.

function createCrudResource(endpoint) {
  return {
    list: (params) => apiClient.get(`${endpoint}/`, { params }).then((r) => r.data),
    retrieve: (id) => apiClient.get(`${endpoint}/${id}/`).then((r) => r.data),
    create: (payload) => apiClient.post(`${endpoint}/`, payload).then((r) => r.data),
    update: (id, payload) => apiClient.put(`${endpoint}/${id}/`, payload).then((r) => r.data),
    patch: (id, payload) => apiClient.patch(`${endpoint}/${id}/`, payload).then((r) => r.data),
    remove: (id) => apiClient.delete(`${endpoint}/${id}/`).then((r) => r.data),
  };
}

export const erpApi = {
  departments: createCrudResource('/departments'),
  programs: createCrudResource('/programs'),
  sections: createCrudResource('/sections'),
  students: createCrudResource('/students'),
  guardians: createCrudResource('/guardians'),
  studentDocuments: {
    ...createCrudResource('/student-documents'),
    verify: (docId, verified) =>
      apiClient.patch(`/student-documents/${docId}/`, { verified }).then((r) => r.data),
  },
  faculty: createCrudResource('/faculty'),
  courses: createCrudResource('/courses'),
  academicYears: createCrudResource('/academic-years'),
  courseOfferings: createCrudResource('/course-offerings'),
  enrollments: createCrudResource('/enrollments'),
  timetableSlots: createCrudResource('/timetable-slots'),
  classSessions: {
    ...createCrudResource('/class-sessions'),
    regenerateQr: (sessionId) =>
      apiClient.post(`/class-sessions/${sessionId}/regenerate-qr/`).then((r) => r.data),
  },
  attendanceRecords: {
    ...createCrudResource('/attendance-records'),
    bulkMark: (sessionId, records) =>
      apiClient.post(`/class-sessions/${sessionId}/mark-attendance/`, { records }).then((r) => r.data),
  },
  attendancePolicy: createCrudResource('/attendance-policy'),
  leaveRequests: {
    ...createCrudResource('/leave-requests'),
    review: (requestId, status, approvedBy) =>
      apiClient
        .patch(`/leave-requests/${requestId}/`, { status, approved_by: approvedBy })
        .then((r) => r.data),
  },
  attendanceAuditLog: {
    list: (params) => apiClient.get('/attendance-audit-log/', { params }).then((r) => r.data),
    retrieve: (id) => apiClient.get(`/attendance-audit-log/${id}/`).then((r) => r.data),
  },
};
