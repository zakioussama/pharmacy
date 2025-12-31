import { Navigate, useLocation } from 'react-router-dom';
import useAuthStore, { ROLES } from '@/store/authStore';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, role } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    // Redirect based on role
    const roleRoutes = {
      [ROLES.ADMIN]: '/admin',
      [ROLES.DOCTOR]: '/doctor',
      [ROLES.PHARMACIST]: '/pharmacist',
      [ROLES.PATIENT]: '/patient',
    };
    return <Navigate to={roleRoutes[role] || '/login'} replace />;
  }

  return children;
};

export default ProtectedRoute;

