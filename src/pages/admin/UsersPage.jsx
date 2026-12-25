import React from 'react';
import { Link } from 'react-router-dom';
import { DEMO_USERS } from '../../data/mockData';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { ROLE_LABELS } from '../../data/schemaMeta';

export default function UsersPage() {
  const columns = [
    { key: 'user_id', header: 'User ID', sortable: true, render: (r) => <span className="mono">{r.user_id}</span> },
    { key: 'display_name', header: 'Display Name', sortable: true, render: (r) => <span className="fw-600">{r.display_name}</span> },
    { key: 'username', header: 'Username', sortable: true, render: (r) => <span className="mono">{r.username}</span> },
    { key: 'email', header: 'Email', sortable: true },
    { key: 'role', header: 'Role', sortable: true, render: (r) => <Badge variant="navy">{ROLE_LABELS[r.role] || r.role}</Badge> },
    { key: 'department_label', header: 'Department / Unit', sortable: true },
    {
      key: 'linked_id',
      header: 'Linked ER Record',
      render: (r) => <span className="mono text-muted">{r.linked_id ? `#${r.linked_id}` : 'Institutional Admin'}</span>,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="User Management"
        subtitle="Frontend demonstration user accounts mapped to Student, Faculty, and Administrator roles."
        actions={
          <Link to="/admin/permissions">
            <Button variant="primary" size="sm">Configure Role Permissions</Button>
          </Link>
        }
      />
      <div className="alert-banner info">
        <span>
          These accounts are part of the frontend-only demo authentication module. Password resets and
          user provisioning are enforced by the backend when integrated.
        </span>
      </div>
      <DataTable
        data={DEMO_USERS}
        columns={columns}
        rowKey="user_id"
        searchKeys={['display_name', 'username', 'email', 'role']}
        searchPlaceholder="Search demo accounts..."
      />
    </div>
  );
}
