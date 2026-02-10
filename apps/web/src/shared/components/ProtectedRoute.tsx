import { Navigate, Outlet } from 'react-router-dom';
import * as Mui from '@/shared/ui/mui';
import { useAuth } from '@/shared/hooks/useAuth';

interface ProtectedRouteProps {
  requiredRole?: 'Admin' | 'User';
}

export function ProtectedRoute({ requiredRole }: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <Mui.Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <Mui.CircularProgress />
      </Mui.Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
