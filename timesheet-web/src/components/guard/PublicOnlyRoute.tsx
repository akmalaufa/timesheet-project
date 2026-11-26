import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context';

export const PublicOnlyRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return null;
  }

  if (isAuthenticated) {
    const destination = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/timesheets';
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
};
