import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CheckCircle } from '@phosphor-icons/react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Badge from '../common/Badge';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../data/schemaMeta';

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { justLoggedInUser, clearJustLoggedIn } = useAuth();

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className={`app-main ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <Topbar onOpenMobile={() => setMobileOpen(true)} />
        <main className="app-content page-enter" key={location.pathname}>
          <Outlet />
        </main>
      </div>

      <Modal
        isOpen={Boolean(justLoggedInUser)}
        onClose={clearJustLoggedIn}
        title="Logged in successfully!"
        subtitle="Welcome to Shree Venkateshwara Hi-Tech Engineering College ERP"
        size="sm"
        footer={
          <Button variant="primary" onClick={clearJustLoggedIn}>
            Continue to Dashboard
          </Button>
        }
      >
        {justLoggedInUser && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                backgroundColor: 'var(--success-50)',
                color: 'var(--success-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <CheckCircle size={26} weight="fill" />
            </div>
            <div>
              <div className="fw-600" style={{ fontSize: 15, color: 'var(--text-primary)' }}>
                Welcome, {justLoggedInUser.display_name}
              </div>
              <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Badge variant="navy">{ROLE_LABELS[justLoggedInUser.role] || justLoggedInUser.role}</Badge>
                <span className="text-muted" style={{ fontSize: 12.5 }}>
                  You have signed in to your portal.
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
