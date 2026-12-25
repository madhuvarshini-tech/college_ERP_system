import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const STORAGE_KEY = 'campuscore_role_permissions_v1';

export const PERMISSION_MODULES = [
  { key: 'studentManagement', label: 'Student Management' },
  { key: 'facultyManagement', label: 'Faculty Management' },
  { key: 'courseManagement', label: 'Course Management' },
  { key: 'timetableManagement', label: 'Timetable Management' },
  { key: 'attendanceManagement', label: 'Attendance Management' },
  { key: 'attendanceCorrections', label: 'Attendance Corrections' },
  { key: 'leaveManagement', label: 'Leave Management' },
  { key: 'attendancePolicies', label: 'Attendance Policies' },
  { key: 'auditLog', label: 'Audit Log' },
  { key: 'systemSettings', label: 'System Settings' },
];

export const PERMISSION_ACTIONS = ['view', 'create', 'edit', 'delete', 'approve'];

export const INITIAL_PERMISSIONS = {
  STUDENT: {
    studentManagement: { view: false, create: false, edit: false, delete: false, approve: false },
    facultyManagement: { view: false, create: false, edit: false, delete: false, approve: false },
    courseManagement: { view: true, create: false, edit: false, delete: false, approve: false },
    timetableManagement: { view: true, create: false, edit: false, delete: false, approve: false },
    attendanceManagement: { view: true, create: false, edit: false, delete: false, approve: false },
    attendanceCorrections: { view: false, create: false, edit: false, delete: false, approve: false },
    leaveManagement: { view: true, create: true, edit: false, delete: false, approve: false },
    attendancePolicies: { view: true, create: false, edit: false, delete: false, approve: false },
    auditLog: { view: false, create: false, edit: false, delete: false, approve: false },
    systemSettings: { view: false, create: false, edit: false, delete: false, approve: false },
  },
  FACULTY: {
    studentManagement: { view: true, create: false, edit: false, delete: false, approve: false },
    facultyManagement: { view: false, create: false, edit: false, delete: false, approve: false },
    courseManagement: { view: true, create: false, edit: false, delete: false, approve: false },
    timetableManagement: { view: true, create: false, edit: false, delete: false, approve: false },
    attendanceManagement: { view: true, create: true, edit: true, delete: false, approve: false },
    attendanceCorrections: { view: true, create: true, edit: true, delete: false, approve: false },
    leaveManagement: { view: true, create: false, edit: false, delete: false, approve: true },
    attendancePolicies: { view: true, create: false, edit: false, delete: false, approve: false },
    auditLog: { view: true, create: false, edit: false, delete: false, approve: false },
    systemSettings: { view: false, create: false, edit: false, delete: false, approve: false },
  },
  ADMIN: {
    studentManagement: { view: true, create: true, edit: true, delete: true, approve: true },
    facultyManagement: { view: true, create: true, edit: true, delete: true, approve: true },
    courseManagement: { view: true, create: true, edit: true, delete: true, approve: true },
    timetableManagement: { view: true, create: true, edit: true, delete: true, approve: true },
    attendanceManagement: { view: true, create: true, edit: true, delete: true, approve: true },
    attendanceCorrections: { view: true, create: true, edit: true, delete: true, approve: true },
    leaveManagement: { view: true, create: true, edit: true, delete: true, approve: true },
    attendancePolicies: { view: true, create: true, edit: true, delete: true, approve: true },
    auditLog: { view: true, create: false, edit: false, delete: false, approve: false },
    systemSettings: { view: true, create: true, edit: true, delete: true, approve: true },
  },
};

const PermissionContext = createContext(null);

function loadPermissions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_PERMISSIONS);
    const parsed = JSON.parse(raw);
    if (!parsed?.ADMIN || !parsed?.FACULTY || !parsed?.STUDENT) {
      return structuredClone(INITIAL_PERMISSIONS);
    }
    return parsed;
  } catch {
    return structuredClone(INITIAL_PERMISSIONS);
  }
}

export function PermissionProvider({ children }) {
  const [permissions, setPermissions] = useState(loadPermissions);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(permissions));
    } catch {
      // Ignore storage errors
    }
  }, [permissions]);

  const hasPermission = useCallback(
    (role, moduleKey, action = 'view') => {
      if (!role || !moduleKey) return false;
      return Boolean(permissions?.[role]?.[moduleKey]?.[action]);
    },
    [permissions]
  );

  const togglePermission = useCallback((role, moduleKey, action) => {
    // Admin retains full control in demo
    if (role === 'ADMIN') return;
    setPermissions((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [moduleKey]: {
          ...prev[role][moduleKey],
          [action]: !prev[role][moduleKey]?.[action],
        },
      },
    }));
  }, []);

  const resetPermissions = useCallback(() => {
    const fresh = structuredClone(INITIAL_PERMISSIONS);
    setPermissions(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  }, []);

  return (
    <PermissionContext.Provider
      value={{
        permissions,
        hasPermission,
        togglePermission,
        resetPermissions,
      }}
    >
      {children}
    </PermissionContext.Provider>
  );
}

export function usePermissions() {
  const ctx = useContext(PermissionContext);
  if (!ctx) throw new Error('usePermissions must be used within PermissionProvider');
  return ctx;
}
