import React from 'react';
import { ArrowCounterClockwise, ShieldCheck, Database } from '@phosphor-icons/react';
import { useData } from '../../context/DataContext';
import { usePermissions } from '../../context/PermissionContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';

export default function SystemSettingsPage() {
  const { db, resetDemoData } = useData();
  const { resetPermissions } = usePermissions();
  const { toast } = useToast();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="System Settings"
        subtitle="Institutional frontend configuration, ER schema summary, and demo state management."
      />

      <div className="dashboard-grid-equal">
        <Card title="Application Mode" subtitle="Frontend-only demonstration state">
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Environment</span>
              <span><Badge variant="info">Frontend Demo Mode</Badge></span>
            </div>
            <div className="detail-item">
              <span className="detail-label">ER Entities Loaded</span>
              <span className="detail-value fw-700">17 Entities</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Persistence</span>
              <span className="detail-value">Browser localStorage</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Total Attendance Records</span>
              <span className="detail-value fw-700">{db.ATTENDANCE_RECORDS.length}</span>
            </div>
          </div>
        </Card>

        <Card title="Demo State Controls" subtitle="Restore initial mock data or default role permissions">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Button
              variant="secondary"
              icon={Database}
              onClick={() => {
                resetDemoData();
                toast.success('Demo Data Reset', 'All 17 ER entities restored to initial state.');
              }}
            >
              Reset All ER Mock Data
            </Button>
            <Button
              variant="secondary"
              icon={ShieldCheck}
              onClick={() => {
                resetPermissions();
                toast.success('Permissions Reset', 'Default Student, Faculty, and Admin permissions restored.');
              }}
            >
              Reset Role Permissions
            </Button>
            <Button
              variant="primary"
              icon={ArrowCounterClockwise}
              onClick={() => {
                resetDemoData();
                resetPermissions();
                toast.success('Full Demo Reset', 'Data and permissions restored.');
              }}
            >
              Reset Everything
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
