import React, { createContext, useCallback, useContext, useState } from 'react';
import { customerLogin, customerRegister } from '../api/customerAuth';

export interface CustomerUser {
  email: string;
  name: string;
  token: string;
}

interface CustomerAuthContextValue {
  user: CustomerUser | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);

export function CustomerAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CustomerUser | null>(() => {
    const token = localStorage.getItem('customer_token');
    const name = localStorage.getItem('customer_name');
    const email = localStorage.getItem('customer_email');
    if (token && name && email) return { token, name, email };
    return null;
  });

  const login = useCallback(async (email: string, password: string) => {
    const res = await customerLogin(email, password);
    localStorage.setItem('customer_token', res.token);
    localStorage.setItem('customer_name', res.name);
    localStorage.setItem('customer_email', res.email);
    setUser({ token: res.token, name: res.name, email: res.email });
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    await customerRegister(name, email, password);
    // Auto-login after registration
    await login(email, password);
  }, [login]);

  const logout = useCallback(() => {
    localStorage.removeItem('customer_token');
    localStorage.removeItem('customer_name');
    localStorage.removeItem('customer_email');
    setUser(null);
  }, []);

  return (
    <CustomerAuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error('useCustomerAuth must be used within CustomerAuthProvider');
  return ctx;
}
