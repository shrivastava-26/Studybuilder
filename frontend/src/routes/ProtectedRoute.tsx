import { Navigate } from 'react-router-dom';
import { ReactNode } from 'react';
import { useAuth } from '../store';
import { ROUTES } from '../constants';

interface Props { children: ReactNode; adminOnly?: boolean }

const ProtectedRoute = ({ children, adminOnly = false }: Props) => {
  const { isLoggedIn, isAdmin } = useAuth();
  if (!isLoggedIn) return <Navigate to={ROUTES.LOGIN} replace />;
  if (adminOnly && !isAdmin) return <Navigate to={ROUTES.DASHBOARD} replace />;
  return <>{children}</>;
};

export default ProtectedRoute;
