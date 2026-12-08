import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

const LOCAL_DEMO_ACCOUNTS = [
  {
    email: 'commissioner@ulb.gov.in',
    roleLabel: 'Municipal Commissioner / ULB Officer',
    shortRole: 'Commissioner',
    name: 'Vikramaditya Kulkarni, IAS',
    canVerifyServices: true,
  },
  {
    email: 'inspector@ulb.gov.in',
    roleLabel: 'Field Inspector',
    shortRole: 'Field Inspector',
    name: 'Ananya Joshi',
    canVerifyServices: true,
  },
  {
    email: 'dept.water@ulb.gov.in',
    roleLabel: 'Department Officer',
    shortRole: 'Dept Officer',
    name: 'Suresh Patil',
    canVerifyServices: true,
  },
  {
    email: 'admin@awastrack.gov.in',
    roleLabel: 'Super Administrator',
    shortRole: 'Super Admin',
    name: 'Rajeshwari Deshmukh',
    canVerifyServices: true,
  },
  {
    email: 'auditor@cag.gov.in',
    roleLabel: 'Read-only Auditor',
    shortRole: 'Auditor',
    name: 'Meera Nair',
    canVerifyServices: false,
  },
];

export const DEMO_ACCOUNTS = import.meta.env.DEV ? LOCAL_DEMO_ACCOUNTS : [];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (!localStorage.getItem('awastrack_token')) return null;
    try {
      return JSON.parse(localStorage.getItem('awastrack_user'));
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('awastrack_token')));

  useEffect(() => {
    const token = localStorage.getItem('awastrack_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => {
        localStorage.setItem('awastrack_user', JSON.stringify(res.data.user));
        setUser(res.data.user);
      })
      .catch(() => {
          localStorage.removeItem('awastrack_token');
          localStorage.removeItem('awastrack_user');
          setUser(null);
        })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('awastrack_token', res.data.token);
      localStorage.setItem('awastrack_user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err.response?.data?.error || 'Unable to connect to AwasTrack API server.',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem('awastrack_token');
    localStorage.removeItem('awastrack_user');
    setUser(null);
  }, []);

  const canModifyServices =
    user &&
    ['super_admin', 'commissioner', 'department_officer', 'field_inspector'].includes(user.role);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, canModifyServices }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
