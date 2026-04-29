import React, { createContext, useCallback, useContext, useState } from 'react';

import { apiFetch } from '../api/client';

interface AuthUser {
  email: string;
  name: string;
  token: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const token = localStorage.getItem('admin_token');
    const name = localStorage.getItem('admin_name');
    const email = localStorage.getItem('admin_email');
    if (token && name && email) return { token, name, email };
    return null;
  });

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<{ token: string; name: string; email: string }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) }
    );
    localStorage.setItem('admin_token', res.token);
    localStorage.setItem('admin_name', res.name);
    localStorage.setItem('admin_email', res.email);
    setUser({ token: res.token, name: res.name, email: res.email });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_name');
    localStorage.removeItem('admin_email');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
