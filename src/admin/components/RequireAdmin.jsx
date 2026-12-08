import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminRouteFallback from './AdminRouteFallback';

export default function RequireAdmin({ children }) {
  const { isAuthenticated, isChecking } = useAuth();
  const location = useLocation();

  if (isChecking) {
    return <AdminRouteFallback label="Checking authentication state..." />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin"
        replace
        state={{
          from: location.pathname,
          notice: 'Please sign in to access the studio dashboard.',
        }}
      />
    );
  }

  return children;
}
