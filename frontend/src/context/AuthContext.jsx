import { createContext, useCallback, useEffect, useState } from 'react';
import { getCurrentUser, login as authLogin, logout as authLogout } from '../services/authService';
import { ensureInitialized } from '../services/userService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    ensureInitialized();
    return getCurrentUser();
  });
  const [authReady, setAuthReady] = useState(true);

  useEffect(() => {
    ensureInitialized();
    setUser(getCurrentUser());
    setAuthReady(true);

    const handleStorage = (e) => {
      if (e.key === 'taskflow_session_v1') {
        setUser(getCurrentUser());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const login = useCallback((userId, password, role) => {
    const result = authLogin(userId, password, role);
    if (result.success) {
      setUser(result.user);
    }
    return result;
  }, []);

  const logout = useCallback(() => {
    authLogout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, authReady, isAuthenticated: Boolean(user), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
