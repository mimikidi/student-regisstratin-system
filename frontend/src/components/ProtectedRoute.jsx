import { Navigate } from "react-router-dom";
import {
  ROLES,
  getCurrentUser,
  getToken,
  hasPermission,
  hasRole,
} from "../services/authService";

function getDashboardRouteForRole(role) {
  if (role === ROLES.ADMIN) return "/admin-dashboard";
  if (role === ROLES.STUDENT) return "/student-dashboard";
  return "/login";
}

function ProtectedRoute({ role, allowedRoles, permission, children }) {
  const token = getToken();
  const user = getCurrentUser();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  const requiredRoles = allowedRoles || (role ? [role] : null);
  if (requiredRoles && !hasRole(requiredRoles, user)) {
    return <Navigate to={getDashboardRouteForRole(user.role)} replace />;
  }

  if (permission && !hasPermission(permission, user)) {
    return <Navigate to={getDashboardRouteForRole(user.role)} replace />;
  }

  return children;
}

export default ProtectedRoute;
