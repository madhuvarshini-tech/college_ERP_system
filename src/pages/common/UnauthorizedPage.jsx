import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldWarning } from '@phosphor-icons/react';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';

export default function UnauthorizedPage() {
  const navigate = useNavigate();
  const { role, getHomeRoute, isAuthenticated } = useAuth();

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: 'var(--bg-canvas)',
      }}
    >
      <div className="card" style={{ maxWidth: 440, width: '100%' }}>
        <div className="card-body" style={{ textAlign: 'center', padding: 36 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 10,
              backgroundColor: 'var(--danger-50)',
              color: 'var(--danger-600)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 14,
            }}
          >
            <ShieldWarning size={26} weight="fill" />
          </div>
          <h1 style={{ fontSize: 20, marginBottom: 8 }}>Access Restricted</h1>
          <p className="text-muted" style={{ marginBottom: 22 }}>
            Your account role does not have permission to open this module.
          </p>
          <Button
            variant="primary"
            onClick={() => navigate(isAuthenticated ? getHomeRoute(role) : '/login', { replace: true })}
          >
            Return to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
