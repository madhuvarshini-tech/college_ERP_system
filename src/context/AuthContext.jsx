import React, { createContext, useContext, useState, useCallback } from 'react';
import { API_CONFIG } from '../services/config';
import { loginRequest, logoutRequest } from '../services/authService';

const AuthContext = createContext(null);

function loadStoredUser() {
  try {
    const raw =
      localStorage.getItem(API_CONFIG.USER_STORAGE_KEY) ||
      sessionStorage.getItem(API_CONFIG.USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);
  const [justLoggedInUser, setJustLoggedInUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const login = useCallback(async ({ identifier, password, rememberMe = true, expectedRole = null }) => {
    setLoading(true);
    try {
      const result = await loginRequest({ identifier, password, rememberMe, expectedRole });
      const target = rememberMe ? localStorage : sessionStorage;
      const other = rememberMe ? sessionStorage : localStorage;

      other.removeItem(API_CONFIG.TOKEN_STORAGE_KEY);
      other.removeItem(API_CONFIG.REFRESH_STORAGE_KEY);
      other.removeItem(API_CONFIG.USER_STORAGE_KEY);

      target.setItem(API_CONFIG.TOKEN_STORAGE_KEY, result.access);
      target.setItem(API_CONFIG.REFRESH_STORAGE_KEY, result.refresh);
      target.setItem(API_CONFIG.USER_STORAGE_KEY, JSON.stringify(result.user));
      setUser(result.user);
      setJustLoggedInUser(result.user);
      return result.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearJustLoggedIn = useCallback(() => {
    setJustLoggedInUser(null);
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    localStorage.removeItem(API_CONFIG.TOKEN_STORAGE_KEY);
    localStorage.removeItem(API_CONFIG.REFRESH_STORAGE_KEY);
    localStorage.removeItem(API_CONFIG.USER_STORAGE_KEY);
    sessionStorage.removeItem(API_CONFIG.TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(API_CONFIG.REFRESH_STORAGE_KEY);
    sessionStorage.removeItem(API_CONFIG.USER_STORAGE_KEY);
    setJustLoggedInUser(null);
    setUser(null);
  }, []);

  const getHomeRoute = useCallback((role) => {
    if (role === 'ADMIN') return '/admin/dashboard';
    if (role === 'FACULTY') return '/faculty/dashboard';
    if (role === 'STUDENT') return '/student/dashboard';
    return '/';
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        role: user?.role || null,
        loading,
        isMockMode: API_CONFIG.USE_MOCK_API,
        justLoggedInUser,
        clearJustLoggedIn,
        login,
        logout,
        getHomeRoute,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
