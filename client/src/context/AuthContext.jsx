import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadMe = useCallback(async () => {
    const token = localStorage.getItem('aquaconnect_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setVendor(data.vendor);
    } catch {
      localStorage.removeItem('aquaconnect_token');
      setUser(null);
      setVendor(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  function applyAuth({ token, user, vendor }) {
    localStorage.setItem('aquaconnect_token', token);
    setUser(user);
    setVendor(vendor || null);
  }

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    applyAuth(data);
    return data;
  }

  async function registerCustomer(payload) {
    const { data } = await api.post('/auth/register/customer', payload);
    applyAuth(data);
    return data;
  }

  async function registerVendor(payload) {
    const { data } = await api.post('/auth/register/vendor', payload);
    applyAuth(data);
    return data;
  }

  function logout() {
    localStorage.removeItem('aquaconnect_token');
    setUser(null);
    setVendor(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, vendor, loading, login, registerCustomer, registerVendor, logout, refresh: loadMe, setVendor }}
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
