import { Navigate } from "react-router-dom";
import { getCurrentUser, getToken } from "../services/authService";

function ProtectedRoute({ role, children }) {
  const token = getToken();
  const user = getCurrentUser();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    if (user.role === "admin") {
      return <Navigate to="/admin-dashboard" replace />;
    }
    if (user.role === "student") {
      return <Navigate to="/student-dashboard" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
