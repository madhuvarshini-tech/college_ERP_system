import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePermissions } from '../context/PermissionContext';

export default function ProtectedRoute({
  allowedRoles,
  permissionModule = null,
  permissionAction = 'view',
  children,
}) {
  const { isAuthenticated, role } = useAuth();
  const { hasPermission } = usePermissions();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  if (permissionModule && !hasPermission(role, permissionModule, permissionAction)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
