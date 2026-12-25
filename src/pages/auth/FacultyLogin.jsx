import React from 'react';
import { ChalkboardTeacher } from '@phosphor-icons/react';
import RoleLoginTemplate from '../../components/auth/RoleLoginTemplate';

export default function FacultyLogin() {
  return (
    <RoleLoginTemplate
      roleKey="faculty"
      expectedRole="FACULTY"
      title="Faculty & Staff Portal"
      subtitle="Sign in with your Employee ID or institutional email"
      icon={ChalkboardTeacher}
      identifierLabel="Employee ID / Email"
      identifierPlaceholder="e.g. EMP-CSE-101 or arjun.mehta@campuscore.edu"
      demoCredentials={{
        id: 'EMP-CSE-101',
        alt: 'faculty',
        password: 'password123',
      }}
    />
  );
}
