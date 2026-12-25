import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { GraduationCap, SidebarSimple, X, SignOut } from '@phosphor-icons/react';
import campusImage from '../../assets/student-banner-campus.jpg';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { usePermissions } from '../../context/PermissionContext';
import { useNotifications } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import { ROLE_NAVIGATION } from './navigationConfig';
import { ROLE_LABELS } from '../../data/schemaMeta';
import { getInitials } from '../../utils/formatters';

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { user, role, getHomeRoute, logout } = useAuth();
  const { db } = useData();
  const { hasPermission } = usePermissions();
  const { unreadCount } = useNotifications();
  const { toast } = useToast();
  const navigate = useNavigate();
  const groups = ROLE_NAVIGATION[role] || [];

  const facultySectionIds = new Set(
    role === 'FACULTY'
      ? db.COURSE_OFFERINGS.filter((o) => o.faculty_id === user?.linked_id).map((o) => o.section_id)
      : []
  );

  const badgeCounts = {
    pendingLeaves: db.LEAVE_REQUESTS.filter((l) => l.status === 'PENDING').length,
    facultyPendingLeaves: db.LEAVE_REQUESTS.filter((l) => {
      if (l.status !== 'PENDING') return false;
      const stu = db.STUDENTS.find((s) => s.student_id === l.student_id);
      return stu && facultySectionIds.has(stu.section_id);
    }).length,
    studentPendingLeaves: db.LEAVE_REQUESTS.filter(
      (l) => l.student_id === user?.linked_id && l.status === 'PENDING'
    ).length,
    studentNotifications: unreadCount,
  };

  const isStudent = role === 'STUDENT';

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside
        className={`sidebar ${isStudent ? 'sidebar--student' : ''} ${collapsed ? 'collapsed' : ''} ${
          mobileOpen ? 'mobile-open' : ''
        }`}
        aria-label="Primary navigation"
      >
        {isStudent ? (
          <div className="sidebar-uni-brand">
            <Link to={getHomeRoute(role)} className="sidebar-uni-link" onClick={onCloseMobile}>
              <span className="sidebar-uni-crest" aria-hidden="true">
                <GraduationCap size={24} weight="fill" />
              </span>
              {!collapsed && (
                <>
                  <span className="sidebar-uni-name">
                    Shree Venkateshwara Hi-Tech Engineering College
                  </span>
                  <span className="sidebar-uni-tag">Learn · Innovate · Excel</span>
                </>
              )}
            </Link>
            {mobileOpen && (
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                style={{ color: '#CBD5E1', position: 'absolute', top: 10, right: 10 }}
              >
                <X size={18} weight="bold" />
              </button>
            )}
          </div>
        ) : (
          <div className="sidebar-brand">
            <Link to={getHomeRoute(role)} className="brand-link" onClick={onCloseMobile}>
              <span className="brand-mark">
                <GraduationCap size={20} weight="fill" />
              </span>
              {!collapsed && (
                <span className="brand-text">
                  <span className="brand-name">CampusCore</span>
                  <span className="brand-sub">College ERP System</span>
                </span>
              )}
            </Link>
            {mobileOpen && (
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                style={{ color: '#CBD5E1' }}
              >
                <X size={18} weight="bold" />
              </button>
            )}
          </div>
        )}

        {!collapsed && role === 'FACULTY' && (
          <div className="sidebar-faculty-card">
            <span className="sidebar-faculty-avatar">{getInitials(user?.display_name)}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.display_name}
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 5 }}>
                <span className="sidebar-role-dot" aria-hidden="true" />
                <span>Faculty Member</span>
              </div>
            </div>
          </div>
        )}

        {!collapsed && !isStudent && (
          <div className="sidebar-role-strip">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="sidebar-role-dot" aria-hidden="true" />
              <span>{ROLE_LABELS[role] || 'User'}</span>
            </span>
            <span className="mono" style={{ fontSize: 10.5, color: '#94A3B8' }}>
              {role}
            </span>
          </div>
        )}

        <nav className="sidebar-nav">
          {groups.map((group, idx) => (
            <div key={group.label || idx} className="nav-group">
              {!collapsed && group.label && (
                <div className="nav-group-label">{group.label}</div>
              )}
              {group.items
                .filter(
                  (item) =>
                    !item.permissionModule || hasPermission(role, item.permissionModule, 'view')
                )
                .map((item) => {
                  const Icon = item.icon;
                  const count = item.badgeKey ? badgeCounts[item.badgeKey] : 0;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.exact}
                      title={collapsed ? item.label : undefined}
                      onClick={onCloseMobile}
                      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                      <span className="nav-item-icon">
                        <Icon size={18} weight="regular" />
                      </span>
                      {!collapsed && <span className="nav-item-label">{item.label}</span>}
                      {!collapsed && count > 0 && (
                        <span className={`nav-item-badge ${isStudent ? 'red' : ''}`}>{count}</span>
                      )}
                    </NavLink>
                  );
                })}
            </div>
          ))}
          {isStudent && (
            <button
              type="button"
              className="nav-item"
              title={collapsed ? 'Logout' : undefined}
              onClick={async () => {
                onCloseMobile();
                await logout();
                toast.info('Logged out', 'You have been signed out of College ERP.');
                navigate('/', { replace: true });
              }}
            >
              <span className="nav-item-icon">
                <SignOut size={18} weight="regular" />
              </span>
              {!collapsed && <span className="nav-item-label">Logout</span>}
            </button>
          )}
        </nav>

        {isStudent && !collapsed && (
          <div className="sidebar-uni-campus">
            <div
              className="sidebar-uni-campus-img"
              style={{ backgroundImage: `url(${campusImage})` }}
              aria-hidden="true"
            />
            <div className="sidebar-uni-campus-scrim" aria-hidden="true" />
            <span className="sidebar-uni-motto">Building a Better Future</span>
          </div>
        )}

        <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {!isStudent && (
            <button
              type="button"
              className="nav-item"
              style={{ color: '#FCA5A5' }}
              title={collapsed ? 'Logout' : undefined}
              onClick={async () => {
                onCloseMobile();
                await logout();
                toast.info('Logged out', 'You have been signed out of College ERP.');
                navigate('/', { replace: true });
              }}
            >
              <span className="nav-item-icon" style={{ color: '#FCA5A5' }}>
                <SignOut size={18} weight="regular" />
              </span>
              {!collapsed && <span className="nav-item-label">Logout</span>}
            </button>
          )}
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <SidebarSimple size={16} weight="bold" />
            {!collapsed && <span>Collapse menu</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
