import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  List,
  Bell,
  SignOut,
  UserCircle,
  ArrowCounterClockwise,
  CaretDown,
} from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useNotifications } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import StudentGlobalSearch from '../student/StudentGlobalSearch';
import { ROUTE_TITLES } from './navigationConfig';
import { ROLE_LABELS } from '../../data/schemaMeta';
import { getInitials, formatDate } from '../../utils/formatters';

export default function Topbar({ onOpenMobile }) {
  const { user, role, logout, isMockMode, getHomeRoute } = useAuth();
  const { db, getStudent, resetDemoData } = useData();
  const { notifications: studentNotifs, unreadCount: studentUnread } = useNotifications();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const routeMeta = ROUTE_TITLES[location.pathname] || {
    title: 'College ERP',
    section: ROLE_LABELS[role] || 'Portal',
  };

  // Build role-contextual live notifications from ER entities
  const notifications = [];
  if (role === 'ADMIN') {
    const pendingLeaves = db.LEAVE_REQUESTS.filter((l) => l.status === 'PENDING');
    pendingLeaves.slice(0, 3).forEach((l) => {
      const stu = getStudent(l.student_id);
      notifications.push({
        id: `leave-${l.request_id}`,
        tone: 'warning',
        title: `Pending ${l.type} Leave`,
        desc: `${stu?.name || 'Student'} · ${formatDate(l.from_date)} to ${formatDate(l.to_date)}`,
        to: '/admin/leaves',
      });
    });
    const unverifiedDocs = db.STUDENT_DOCUMENTS.filter((d) => !d.verified).length;
    if (unverifiedDocs > 0) {
      notifications.push({
        id: 'docs',
        tone: 'info',
        title: `${unverifiedDocs} Unverified Documents`,
        desc: 'Review student document verification status.',
        to: '/admin/students',
      });
    }
  } else if (role === 'FACULTY') {
    const scheduled = db.CLASS_SESSIONS.filter((s) => {
      const off = db.COURSE_OFFERINGS.find((o) => o.offering_id === s.offering_id);
      return off?.faculty_id === user?.linked_id && s.status === 'SCHEDULED';
    });
    scheduled.slice(0, 2).forEach((s) => {
      notifications.push({
        id: `sess-${s.session_id}`,
        tone: 'info',
        title: 'Scheduled Class Session',
        desc: `Session #${s.session_id} on ${formatDate(s.session_date)} · Ready for attendance`,
        to: '/faculty/attendance',
      });
    });
    const pending = db.LEAVE_REQUESTS.filter((l) => l.status === 'PENDING').length;
    if (pending > 0) {
      notifications.push({
        id: 'fac-leave',
        tone: 'warning',
        title: `${pending} Pending Leave Requests`,
        desc: 'Review leave applications from assigned sections.',
        to: '/faculty/leaves',
      });
    }
  } else if (role === 'STUDENT') {
    studentNotifs.slice(0, 4).forEach((n) => {
      notifications.push({
        id: n.id,
        tone: n.category === 'Leave' ? 'warning' : n.category === 'Attendance' ? 'success' : 'info',
        title: n.title,
        desc: n.message,
        to: '/student/notifications',
      });
    });
  }

  const handleLogout = async () => {
    setProfileOpen(false);
    await logout();
    toast.info('Signed out', 'You have been logged out securely.');
    navigate('/', { replace: true });
  };

  const handleResetDemo = () => {
    resetDemoData();
    setProfileOpen(false);
    toast.success('Demo data reset', 'All 17 ER entities restored to initial state.');
  };

  const profileRoute =
    role === 'FACULTY'
      ? '/faculty/profile'
      : role === 'STUDENT'
      ? '/student/profile'
      : '/admin/dashboard';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
        >
          <List size={20} weight="bold" />
        </button>
        <div className="topbar-heading">
          <div className="breadcrumb">
            <Link to={getHomeRoute(role)} style={{ color: 'inherit' }}>
              CampusCore
            </Link>
            <span className="breadcrumb-sep">/</span>
            <span>{routeMeta.section}</span>
            {routeMeta.title && (
              <>
                <span className="breadcrumb-sep">/</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                  {routeMeta.title}
                </span>
              </>
            )}
          </div>
          <span className="topbar-title">{routeMeta.title}</span>
        </div>
      </div>

      <div className="topbar-right">
        {role === 'STUDENT' && <StudentGlobalSearch />}
        <span
          className="api-mode-pill"
          title="Frontend-only demonstration mode using local mock data."
        >
          <span className="api-mode-dot" aria-hidden="true" />
          <span>Frontend Demo Mode</span>
        </span>

        {/* Notifications */}
        <div className="dropdown-anchor" ref={notifRef}>
          <button
            type="button"
            className="icon-btn"
            aria-label="Notifications"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
          >
            <Bell size={18} weight="regular" />
            {(role === 'STUDENT' ? studentUnread : notifications.length) > 0 && (
              <span className="notif-count">
                {role === 'STUDENT' ? studentUnread : notifications.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="dropdown-panel notif-panel" role="menu">
              <div className="dropdown-header">
                <span className="dropdown-header-title">Notifications</span>
                <span className="badge badge-info">{notifications.length} active</span>
              </div>
              <div className="notif-list">
                {notifications.length === 0 ? (
                  <div style={{ padding: 20, textAlign: 'center', fontSize: 12.5 }} className="text-muted">
                    You are all caught up.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <Link
                      key={n.id}
                      to={n.to}
                      className="notif-item"
                      onClick={() => setNotifOpen(false)}
                      style={{ color: 'inherit' }}
                    >
                      <span className={`notif-dot ${n.tone}`} aria-hidden="true" />
                      <div>
                        <div className="notif-title">{n.title}</div>
                        <div className="notif-desc">{n.desc}</div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="dropdown-anchor" ref={profileRef}>
          <button
            type="button"
            className="profile-trigger"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-haspopup="menu"
            aria-expanded={profileOpen}
          >
            <span className={`avatar ${role === 'ADMIN' ? '' : 'royal'}`}>
              {getInitials(user?.display_name)}
            </span>
            <span className="profile-meta">
              <span className="profile-name">{user?.display_name}</span>
              <span className="profile-role">{ROLE_LABELS[role]}</span>
            </span>
            <CaretDown size={13} weight="bold" style={{ color: 'var(--text-muted)' }} />
          </button>

          {profileOpen && (
            <div className="dropdown-panel" role="menu">
              <div className="dropdown-header" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
                <span className="dropdown-header-title">{user?.display_name}</span>
                <span style={{ fontSize: 12 }} className="text-muted">
                  {user?.email}
                </span>
              </div>
              <div className="dropdown-body">
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate(profileRoute);
                  }}
                >
                  <UserCircle size={16} />
                  <span>{role === 'ADMIN' ? 'Dashboard Overview' : 'My Profile'}</span>
                </button>
                {isMockMode && (
                  <button type="button" className="dropdown-item" onClick={handleResetDemo}>
                    <ArrowCounterClockwise size={16} />
                    <span>Reset Demo Data</span>
                  </button>
                )}
                <div className="dropdown-divider" />
                <button type="button" className="dropdown-item danger" onClick={handleLogout}>
                  <SignOut size={16} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
