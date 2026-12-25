import React from 'react';
import { ShieldCheck } from '@phosphor-icons/react';
import RoleLoginTemplate from '../../components/auth/RoleLoginTemplate';

export default function AdminLogin() {
  return (
    <RoleLoginTemplate
      roleKey="admin"
      expectedRole="ADMIN"
      title="Administrator Portal"
      subtitle="Sign in with your administrator username or email"
      icon={ShieldCheck}
      identifierLabel="Username / Email"
      identifierPlaceholder="e.g. admin or admin@campuscore.edu"
      demoCredentials={{
        id: 'admin',
        alt: 'admin@campuscore.edu',
        password: 'password123',
      }}
    />
  );
}
