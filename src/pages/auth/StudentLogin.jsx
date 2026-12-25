import React from 'react';
import { GraduationCap } from '@phosphor-icons/react';
import RoleLoginTemplate from '../../components/auth/RoleLoginTemplate';

export default function StudentLogin() {
  return (
    <RoleLoginTemplate
      roleKey="student"
      expectedRole="STUDENT"
      title="Student Portal"
      subtitle="Sign in with your Admission Number or Student ID"
      icon={GraduationCap}
      identifierLabel="Admission Number / Student ID"
      identifierPlaceholder="e.g. ADM2024001 or 24CSE001"
      demoCredentials={{
        id: 'ADM2024001',
        alt: 'student',
        password: 'password123',
      }}
    />
  );
}
