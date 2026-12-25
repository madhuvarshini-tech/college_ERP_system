import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  GraduationCap,
  Eye,
  EyeSlash,
  WarningCircle,
  ShieldCheck,
  ArrowRight,
} from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DEMO_USERS } from '../../data/mockData';
import { requestPasswordReset } from '../../services/authService';
import Button from '../../components/common/Button';
import FormField from '../../components/forms/FormField';
import Modal from '../../components/common/Modal';

export default function LoginPage() {
  const { isAuthenticated, role, login, loading, getHomeRoute, isMockMode } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');

  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  if (isAuthenticated) {
    return <Navigate to={getHomeRoute(role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const errors = {};
    if (!identifier.trim()) errors.identifier = 'Enter your username or institutional email.';
    if (!password) errors.password = 'Enter your password.';
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      const signedInUser = await login({ identifier: identifier.trim(), password, rememberMe });
      toast.success('Welcome back', `Signed in as ${signedInUser.display_name}.`);
      navigate(getHomeRoute(signedInUser.role), { replace: true });
    } catch (err) {
      setAuthError(err.message || 'Unable to sign in. Please verify your credentials.');
    }
  };

  const fillDemo = (demoUser) => {
    setIdentifier(demoUser.username);
    setPassword(demoUser.password);
    setFieldErrors({});
    setAuthError('');
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetLoading(true);
    setResetMessage('');
    try {
      const res = await requestPasswordReset(resetEmail.trim());
      setResetMessage(res.detail);
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Institutional Branding Panel */}
      <section className="login-brand-panel" aria-label="CampusCore ERP Overview">
        <div className="login-brand-top">
          <div className="login-logo-row">
            <span className="login-logo-box">
              <GraduationCap size={26} weight="fill" />
            </span>
            <div>
              <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.02em' }}>
                CampusCore ERP
              </div>
              <div style={{ fontSize: 12.5, color: '#94A3B8' }}>
                Smart Student &amp; Attendance Management
              </div>
            </div>
          </div>
        </div>

        <div className="login-brand-body">
          <h1 className="login-hero-title">
            Unified academic records and attendance governance.
          </h1>
          <p className="login-hero-desc">
            Role-based access for administrators, faculty members, and students — built on a
            strictly normalized 17-entity academic schema ready for Django REST Framework.
          </p>

          <div className="login-highlights">
            <div className="login-highlight-item">
              <div className="login-highlight-num">17</div>
              <div className="login-highlight-label">ER Diagram Entities</div>
            </div>
            <div className="login-highlight-item">
              <div className="login-highlight-num">3</div>
              <div className="login-highlight-label">Role-Based Portals</div>
            </div>
            <div className="login-highlight-item">
              <div className="login-highlight-num">QR + Manual</div>
              <div className="login-highlight-label">Attendance Workflows</div>
            </div>
            <div className="login-highlight-item">
              <div className="login-highlight-num">Audited</div>
              <div className="login-highlight-label">Modification History</div>
            </div>
          </div>
        </div>

        <div className="login-brand-footer">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={16} weight="fill" color="#34D399" />
            Frontend API target: Django REST Framework + MySQL
          </span>
          <span>v1.0.0</span>
        </div>
      </section>

      {/* Sign-in Form Panel */}
      <section className="login-form-panel">
        <div className="login-card">
          <div className="login-card-header">
            <h2 className="login-card-title">Sign in to your portal</h2>
            <p className="login-card-subtitle">
              Enter your institutional credentials to access your role dashboard.
            </p>
          </div>

          {authError && (
            <div className="alert-banner danger" role="alert" style={{ marginBottom: 18 }}>
              <WarningCircle size={18} weight="fill" style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <FormField
              label="Username or Email"
              name="identifier"
              type="text"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (fieldErrors.identifier) setFieldErrors((p) => ({ ...p, identifier: '' }));
              }}
              placeholder="e.g. admin or admin@campuscore.edu"
              autoComplete="username"
              required
              error={fieldErrors.identifier}
            />

            <FormField
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              error={fieldErrors.password}
              endAdornment={
                <button
                  type="button"
                  className="input-action-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? <EyeSlash size={17} /> : <Eye size={17} />}
                </button>
              }
            />

            <div className="login-options-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setResetEmail(identifier.includes('@') ? identifier : '');
                  setResetMessage('');
                  setResetOpen(true);
                }}
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {isMockMode && (
            <div className="demo-accounts-box">
              <div className="demo-accounts-title">Demo Accounts (Frontend Preview Only)</div>
              <div className="demo-account-list">
                {DEMO_USERS.map((u) => (
                  <button
                    key={u.user_id}
                    type="button"
                    className="demo-account-btn"
                    onClick={() => fillDemo(u)}
                  >
                    <div>
                      <div className="demo-account-role">{u.role === 'ADMIN' ? 'Administrator' : u.role === 'FACULTY' ? 'Faculty Member' : 'Student'}</div>
                      <div className="demo-account-creds">
                        {u.username} / {u.password}
                      </div>
                    </div>
                    <ArrowRight size={15} weight="bold" style={{ color: 'var(--royal-600)' }} />
                  </button>
                ))}
              </div>
              <p className="form-helper" style={{ marginTop: 10 }}>
                Mock authentication is strictly for frontend demonstration and is not production security. Switch <code>VITE_USE_MOCK_API=false</code> to connect Django JWT auth.
              </p>
            </div>
          )}
        </div>
      </section>

      <Modal
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset Password"
        subtitle="Enter your registered college email to request a password reset link."
        size="sm"
      >
        <form onSubmit={handleResetSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <FormField
            label="Institutional Email"
            name="resetEmail"
            type="email"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            placeholder="name@campuscore.edu"
            required
          />
          {resetMessage && (
            <div className="alert-banner info">
              <span>{resetMessage}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              Close
            </Button>
            <Button type="submit" variant="primary" loading={resetLoading}>
              Send Reset Link
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
