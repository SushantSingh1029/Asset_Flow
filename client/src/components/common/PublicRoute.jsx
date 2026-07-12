import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LoadingComponent from './LoadingComponent';

const PublicRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingComponent fullScreen />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
