import React from 'react';
import { ArrowCounterClockwise, Check, X, ShieldCheck } from '@phosphor-icons/react';
import {
  usePermissions,
  PERMISSION_MODULES,
  PERMISSION_ACTIONS,
} from '../../context/PermissionContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';

const ROLES_ORDER = [
  { key: 'STUDENT', label: 'Student', editable: true },
  { key: 'FACULTY', label: 'Faculty', editable: true },
  { key: 'ADMIN', label: 'Administrator', editable: false },
];

export default function RolePermissionsPage() {
  const { permissions, togglePermission, resetPermissions } = usePermissions();
  const { appendSystemAudit } = useData();
  const { toast } = useToast();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Role & Permission Management"
        subtitle="Configure module-level View, Create, Edit, Delete, and Approve permissions across Student, Faculty, and Administrator roles."
        actions={
          <Button
            variant="secondary"
            icon={ArrowCounterClockwise}
            onClick={() => {
              resetPermissions();
              toast.success('Permissions reset', 'Default role permission matrix restored.');
            }}
          >
            Reset Defaults
          </Button>
        }
      />

      <div className="alert-banner info">
        <ShieldCheck size={18} weight="fill" style={{ flexShrink: 0, marginTop: 1 }} />
        <span>
          <strong>Live Demo Enforcement:</strong> Changes here immediately take effect in navigation,
          action buttons, and action handlers across Faculty and Student portals. (In production,
          the same checks must also be enforced on the backend.)
        </span>
      </div>

      <Card
        title="Permission Matrix"
        subtitle="Click any Student or Faculty permission badge to toggle access. Administrator retains full control."
        compact
      >
        <div className="table-scroll" style={{ margin: '-14px -20px' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ minWidth: 200 }}>Module</th>
                {ROLES_ORDER.map((r) => (
                  <th key={r.key} style={{ minWidth: 260 }}>
                    {r.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSION_MODULES.map((mod) => (
                <tr key={mod.key}>
                  <td className="fw-600">{mod.label}</td>
                  {ROLES_ORDER.map((r) => {
                    const modPerms = permissions?.[r.key]?.[mod.key] || {};
                    return (
                      <td key={r.key}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {PERMISSION_ACTIONS.map((action) => {
                            const allowed = Boolean(modPerms[action]);
                            const label = action.charAt(0).toUpperCase() + action.slice(1);
                            if (!r.editable) {
                              return (
                                <Badge key={action} variant={allowed ? 'success' : 'neutral'}>
                                  {allowed ? <Check size={11} weight="bold" /> : <X size={11} weight="bold" />}
                                  <span>{label}</span>
                                </Badge>
                              );
                            }
                            return (
                              <button
                                key={action}
                                type="button"
                                onClick={() => {
                                  togglePermission(r.key, mod.key, action);
                                  toast.info(
                                    `${r.label} · ${mod.label}`,
                                    `${label} ${allowed ? 'disabled' : 'enabled'}.`
                                  );
                                }}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '3px 8px',
                                  borderRadius: 6,
                                  fontSize: 11.5,
                                  fontWeight: 600,
                                  border: `1px solid ${allowed ? '#a7f3d0' : '#e2e8f0'}`,
                                  backgroundColor: allowed ? '#ecfdf5' : '#f8fafc',
                                  color: allowed ? '#047857' : '#64748b',
                                  transition: 'all 120ms ease',
                                }}
                              >
                                {allowed ? <Check size={11} weight="bold" /> : <X size={11} weight="bold" />}
                                <span>{label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
