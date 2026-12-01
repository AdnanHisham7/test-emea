import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [appConfig, setAppConfig] = useState({
    imageUploadEnabled: false,
    allowedEmailDomain: '',
  });

  // Load app config (Cloudinary availability, email domain rule) and restore session
  useEffect(() => {
    async function initialize() {
      try {
        const configRes = await api.get('/config');
        setAppConfig(configRes.data);
      } catch {
        // Keep safe defaults if config request fails temporarily
      }

      const savedToken = localStorage.getItem('token');
      if (!savedToken) {
        setAuthLoading(false);
        return;
      }

      try {
        const meRes = await api.get('/auth/me');
        setUser(meRes.data.user);
      } catch {
        // Token is invalid or expired; clear it cleanly
        localStorage.removeItem('token');
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    }

    initialize();
  }, []);

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  async function signup(name, email, password) {
    const res = await api.post('/auth/signup', { name, email, password });
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, authLoading, appConfig, login, signup, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
