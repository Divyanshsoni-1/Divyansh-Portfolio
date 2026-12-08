import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCurrentAdmin, loginWithCredentials, logoutAdminSession } from '../../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [status, setStatus] = useState('checking'); // 'checking' | 'authenticated' | 'unauthenticated'
  const [authNotice, setAuthNotice] = useState('');

  const verifySession = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setStatus('checking');
    }

    try {
      const data = await fetchCurrentAdmin();
      if (data?.admin) {
        setAdmin(data.admin);
        setStatus('authenticated');
        setAuthNotice('');
        return { authenticated: true, admin: data.admin };
      }

      setAdmin(null);
      setStatus('unauthenticated');
      return { authenticated: false, admin: null };
    } catch (err) {
      setAdmin(null);
      setStatus('unauthenticated');
      if (silent && err?.status === 401) {
        setAuthNotice('Your session has expired. Please sign in again.');
      }
      return { authenticated: false, admin: null, error: err };
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      verifySession();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [verifySession]);

  const login = useCallback(async ({ email, password }) => {
    const data = await loginWithCredentials({ email, password });
    setAdmin(data.admin);
    setStatus('authenticated');
    setAuthNotice('');
    return data.admin;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutAdminSession();
    } catch {
      // Clear local auth state even if the cookie/session already expired on the server
    } finally {
      setAdmin(null);
      setStatus('unauthenticated');
      setAuthNotice('');
    }
  }, []);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice('');
  }, []);

  const value = useMemo(
    () => ({
      admin,
      status,
      isAuthenticated: status === 'authenticated' && Boolean(admin),
      isChecking: status === 'checking',
      authNotice,
      setAuthNotice,
      clearAuthNotice,
      verifySession,
      login,
      logout,
    }),
    [admin, status, authNotice, clearAuthNotice, verifySession, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
