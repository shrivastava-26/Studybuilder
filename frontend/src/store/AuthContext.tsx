import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { SESSION_KEY } from '../constants';
import { client, registerUnauthHandler, clearUnauthHandler } from '../lib';
import { gql } from '@apollo/client';

const ME_QUERY = gql`query Me { me { id email role } }`;

interface AuthContextType {
  isLoggedIn:  boolean;
  userRole:    string;
  userEmail:   string;
  isAdmin:     boolean;
  login:       (role?: string, email?: string) => void;
  logout:      () => void;
  rehydrate:   (role: string, email: string) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(() => sessionStorage.getItem(SESSION_KEY) === 'true');
  const [userRole,   setUserRole]   = useState(() => sessionStorage.getItem('userRole')  || '');
  const [userEmail,  setUserEmail]  = useState(() => sessionStorage.getItem('userEmail') || '');
  const [checked,    setChecked]    = useState(false);

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('userEmail');
    setIsLoggedIn(false);
    setUserRole('');
    setUserEmail('');
    client.clearStore();
  }, []);

  // Register the 401 handler so Apollo can trigger logout from outside React
  useEffect(() => {
    registerUnauthHandler(logout);
    return () => clearUnauthHandler();
  }, [logout]);

  // On boot: if sessionStorage says logged in, verify the cookie is still valid
  useEffect(() => {
    if (!isLoggedIn) { setChecked(true); return; }
    client
      .query({ query: ME_QUERY, fetchPolicy: 'network-only' })
      .then(({ data }) => {
        if (data?.me) {
          sessionStorage.setItem('userRole',  data.me.role);
          sessionStorage.setItem('userEmail', data.me.email);
          setUserRole(data.me.role);
          setUserEmail(data.me.email);
        } else {
          logout();
        }
      })
      .catch(() => logout())
      .finally(() => setChecked(true));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = (role = 'VIEWER', email = '') => {
    sessionStorage.setItem(SESSION_KEY,  'true');
    sessionStorage.setItem('userRole',   role);
    sessionStorage.setItem('userEmail',  email);
    setIsLoggedIn(true);
    setUserRole(role);
    setUserEmail(email);
  };

  const rehydrate = (role: string, email: string) => {
    sessionStorage.setItem('userRole',  role);
    sessionStorage.setItem('userEmail', email);
    setUserRole(role);
    setUserEmail(email);
    setIsLoggedIn(true);
  };

  // Don't render children until the boot check completes — prevents flash of protected content
  if (!checked) return null;

  return (
    <AuthContext.Provider value={{
      isLoggedIn,
      userRole,
      userEmail,
      isAdmin: userRole === 'ADMIN',
      login,
      logout,
      rehydrate,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
