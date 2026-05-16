import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('ttm_user') || 'null'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ttm_token');
    if (!token) {
      setLoading(false);
      return;
    }

    authService
      .me()
      .then((res) => {
        setUser(res.user);
        localStorage.setItem('ttm_user', JSON.stringify(res.user));
      })
      .catch(() => {
        localStorage.removeItem('ttm_token');
        localStorage.removeItem('ttm_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persistSession = (res) => {
    localStorage.setItem('ttm_token', res.token);
    localStorage.setItem('ttm_user', JSON.stringify(res.user));
    setUser(res.user);
  };

  const login = async (payload) => {
    const res = await authService.login(payload);
    persistSession(res);
    toast.success('Welcome back');
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    persistSession(res);
    toast.success('Account created');
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      localStorage.removeItem('ttm_token');
      localStorage.removeItem('ttm_user');
      setUser(null);
      toast.success('Logged out');
    }
  };

  const updateUser = (nextUser) => {
    setUser(nextUser);
    localStorage.setItem('ttm_user', JSON.stringify(nextUser));
  };

  const value = useMemo(() => ({ user, loading, isAdmin: user?.role === 'Admin', login, register, logout, updateUser }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
