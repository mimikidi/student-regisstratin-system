 
import { useNavigate } from "react-router-dom";
import { GraduationCap, LogOut, User } from "lucide-react";
import { getCurrentUser, logout } from "../services/authService";
import ThemeToggle from "./ThemeToggle";
import "../styles/Dashboard.css";

function Navbar({ title = "Student Registration System" }) {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="dashboard-navbar">
      <div className="navbar-brand">
        <GraduationCap size={24} />
        <span>{title}</span>
      </div>

      <div className="navbar-actions">
        {user && (
          <div className="navbar-user">
            <User size={18} />
            <span>{user.full_name}</span>
            <span className="role-badge">{user.role}</span>
          </div>
        )}

        <ThemeToggle />

        <button type="button" className="logout-button" onClick={handleLogout}>
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
