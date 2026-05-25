import { Navigate } from 'react-router-dom';
import { useAuth }  from '../context/AuthContext';

const ROLE_HOME = {
  resident:   '/resident',
  clerk:      '/clerk',
  admin:      '/admin',
  superadmin: '/superadmin',
};

export default function ProtectedRoute({ children, role, roles, permission, permissions }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  // Role check
  if (role && user.role !== role) {
    return <Navigate to={ROLE_HOME[user.role] || '/'} replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role] || '/'} replace />;
  }

  // FIX #9 — real permission checking (superadmin always passes)
  if (user.role !== 'superadmin') {
    if (permission && !user.permissions?.includes(permission)) {
      return <Navigate to="/unauthorized" replace />;
    }
    if (permissions && !permissions.some(p => user.permissions?.includes(p))) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
}