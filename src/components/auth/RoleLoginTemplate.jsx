import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Eye,
  EyeSlash,
  ArrowLeft,
  WarningCircle,
} from '@phosphor-icons/react';
import campusImage from '../../assets/college-campus.jpg';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { requestPasswordReset } from '../../services/authService';
import Button from '../common/Button';
import FormField from '../forms/FormField';
import Modal from '../common/Modal';

export default function RoleLoginTemplate({
  roleKey,
  expectedRole,
  title,
  subtitle,
  icon: RoleIcon,
  identifierLabel,
  identifierPlaceholder,
  demoCredentials,
}) {
  const { isAuthenticated, role, login, loading, getHomeRoute } = useAuth();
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

  if (isAuthenticated && role === expectedRole) {
    return <Navigate to={getHomeRoute(role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const errors = {};
    if (!identifier.trim()) errors.identifier = `${identifierLabel} is required.`;
    if (!password) errors.password = 'Password is required.';
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      const signedIn = await login({
        identifier: identifier.trim(),
        password,
        rememberMe,
        expectedRole,
      });
      toast.success('Logged in successfully', `Welcome, ${signedIn.display_name}.`);
      navigate(getHomeRoute(signedIn.role), { replace: true });
    } catch (err) {
      setAuthError(err.message || 'Invalid login credentials.');
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetLoading(true);
    try {
      const res = await requestPasswordReset(resetEmail.trim());
      setResetMessage(res.detail);
    } finally {
      setResetLoading(false);
    }
  };

  const buttonColor =
    roleKey === 'admin' ? '#0d7a72' : roleKey === 'faculty' ? '#1a73e8' : '#1352c4';

  return (
    <div className="portal-shell">
      <div className="portal-bg-wrap" aria-hidden="true">
        <img src={campusImage} alt="" className="portal-bg-img" />
      </div>
      <div className="portal-overlay" aria-hidden="true" />

      <header className="portal-header">
        <Link to="/" className="portal-brand">
          <span className="portal-emblem" aria-hidden="true">
            <GraduationCap size={21} weight="fill" />
          </span>
          <span className="portal-brand-divider" aria-hidden="true" />
          <span className="portal-brand-title">COLLEGE ERP</span>
        </Link>

        <Link
          to="/"
          className="portal-nav-btn"
          style={{ textDecoration: 'none' }}
        >
          <ArrowLeft size={16} weight="bold" />
          <span>Back to Role Selection</span>
        </Link>
      </header>

      <main className="role-login-wrap">
        <div className={`role-login-card ${roleKey}`}>
          <div className="role-login-head">
            <span className={`role-login-badge ${roleKey}`} aria-hidden="true">
              <RoleIcon size={26} weight="fill" />
            </span>
            <div>
              <h1 className="role-login-title">{title}</h1>
              <p className="role-login-subtitle">{subtitle}</p>
            </div>
          </div>

          {authError && (
            <div className="alert-banner danger" role="alert" style={{ marginBottom: 16 }}>
              <WarningCircle size={18} weight="fill" style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            <FormField
              label={identifierLabel}
              name="identifier"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (fieldErrors.identifier) setFieldErrors((p) => ({ ...p, identifier: '' }));
              }}
              placeholder={identifierPlaceholder}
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

            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={loading}
              style={{ backgroundColor: buttonColor, color: '#ffffff' }}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>

          <div style={{ marginTop: 14, textAlign: 'center' }}>
            <Link
              to="/"
              className="link-btn"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13 }}
            >
              <ArrowLeft size={13} weight="bold" />
              Back to role selection
            </Link>
          </div>

          <div className="role-demo-box">
            <div className="role-demo-header">
              <span className="role-demo-label">Development Demo Credentials Only</span>
              <button
                type="button"
                className="link-btn"
                style={{ fontSize: 12 }}
                onClick={() => {
                  setIdentifier(demoCredentials.id);
                  setPassword(demoCredentials.password);
                  setFieldErrors({});
                  setAuthError('');
                }}
              >
                Auto-fill
              </button>
            </div>
            <div className="mono" style={{ fontSize: 12, color: '#334155' }}>
              ID / Email: <strong>{demoCredentials.id}</strong> (or {demoCredentials.alt})
              <br />
              Password: <strong>{demoCredentials.password}</strong>
            </div>
            <p className="form-helper" style={{ marginTop: 6 }}>
              Frontend-only mock authentication for demonstration. Not production-secure.
            </p>
          </div>
        </div>
      </main>

      <footer className="portal-footer">
        &copy; College ERP | Smart Campus Management
      </footer>

      <Modal
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Forgot Password"
        subtitle="Enter your institutional email to simulate a password reset request."
        size="sm"
      >
        <form onSubmit={handleResetSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
            <Button variant="secondary" onClick={() => setResetOpen(false)}>Close</Button>
            <Button type="submit" variant="primary" loading={resetLoading}>Send Reset Link</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
