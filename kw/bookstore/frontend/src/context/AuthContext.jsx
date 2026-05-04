import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import { authAPI } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('bookstore_token');
      if (storedToken) {
        const decoded = jwtDecode(storedToken);
        if (decoded.exp * 1000 > Date.now()) {
          setToken(storedToken);
          setUser({
            id: decoded.userId || decoded.sub,
            email: decoded.email || decoded.sub,
            firstName: decoded.firstName || '',
            lastName: decoded.lastName || '',
            role: decoded.role || 'USER',
          });
        } else {
          localStorage.removeItem('bookstore_token');
        }
      }
    } catch {
      localStorage.removeItem('bookstore_token');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { token: jwt, user: u } = res.data;
    localStorage.setItem('bookstore_token', jwt);
    setToken(jwt);
    try {
      const d = jwtDecode(jwt);
      setUser({
        id: u?.id || d.userId || d.sub,
        email: u?.email || d.email || d.sub,
        firstName: u?.firstName || d.firstName || '',
        lastName: u?.lastName || d.lastName || '',
        role: u?.role || d.role || 'USER',
      });
    } catch {
      setUser(u);
    }
    return res.data;
  }, []);

  const register = useCallback(async (data) => {
    const res = await authAPI.register(data);
    return res.data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('bookstore_token');
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user, token, loading,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === 'ADMIN',
    login, register, logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
