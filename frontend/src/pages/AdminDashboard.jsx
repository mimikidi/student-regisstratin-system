import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardCheck, LayoutDashboard, Users } from "lucide-react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Loading from "../components/Loading";
import api from "../services/api";
import { getCurrentUser } from "../services/authService";
import "../styles/Dashboard.css";

const SIDEBAR_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "students", label: "Students", icon: Users },
  { id: "registrations", label: "Registrations", icon: ClipboardCheck },
];

function AdminDashboard() {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();

  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadAdminData() {
      try {
        setLoading(true);
        setError("");

        const [statsRes, studentsRes, regRes] = await Promise.all([
          api.get("/admin/dashboard"),
          api.get("/admin/students"),
          api.get("/admin/registrations"),
        ]);

        if (!isMounted) return;
        setStats(statsRes.data?.data || null);
        setStudents(studentsRes.data?.data || []);
        setRegistrations(regRes.data?.data || []);
      } catch (err) {
        if (!isMounted) return;
        if (err.response?.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        setError(
          err.response?.data?.message ||
            "Unable to load admin dashboard data.",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadAdminData();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  return (
    <div className="dashboard-layout">
      <Navbar title="Admin Portal" />

      <div className="dashboard-body">
        <Sidebar
          items={SIDEBAR_ITEMS}
          activeItem={activeTab}
          onSelect={setActiveTab}
        />

        <main className="dashboard-content">
          <div className="dashboard-header">
            <h1>Admin Dashboard</h1>
            <p>Signed in as {currentUser?.full_name || "Administrator"}</p>
          </div>

          {error && <p className="dashboard-error">{error}</p>}

          {loading ? (
            <Loading message="Loading admin statistics..." />
          ) : (
            <>
              {activeTab === "overview" && (
                <div className="stats-grid">
                  <div className="stat-card">
                    <span>Total Students</span>
                    <strong>{stats?.totalStudents ?? 0}</strong>
                  </div>
                  <div className="stat-card">
                    <span>Total Courses</span>
                    <strong>{stats?.totalCourses ?? 0}</strong>
                  </div>
                  <div className="stat-card">
                    <span>Total Departments</span>
                    <strong>{stats?.totalDepartments ?? 0}</strong>
                  </div>
                  <div className="stat-card">
                    <span>Pending Registrations</span>
                    <strong>{stats?.pendingRegistrations ?? 0}</strong>
                  </div>
                </div>
              )}

              {activeTab === "students" && (
                <section className="dashboard-card">
                  <h2>Registered Students ({students.length})</h2>
                  {students.length === 0 ? (
                    <p className="empty-state">No registered students yet.</p>
                  ) : (
                    <div className="table-wrapper">
                      <table className="dashboard-table">
                        <thead>
                          <tr>
                            <th>Student #</th>
                            <th>Full Name</th>
                            <th>Email</th>
                            <th>Department</th>
                          </tr>
                        </thead>
                        <tbody>
                          {students.map((student) => (
                            <tr key={student.id}>
                              <td>{student.student_number}</td>
                              <td>{student.full_name}</td>
                              <td>{student.email}</td>
                              <td>{student.department_name || "-"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {activeTab === "registrations" && (
                <section className="dashboard-card">
                  <h2>Course Registrations ({registrations.length})</h2>
                  {registrations.length === 0 ? (
                    <p className="empty-state">No registrations found.</p>
                  ) : (
                    <div className="table-wrapper">
                      <table className="dashboard-table">
                        <thead>
                          <tr>
                            <th>Student</th>
                            <th>Email</th>
                            <th>Course</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {registrations.map((reg) => (
                            <tr key={reg.registration_id || reg.id}>
                              <td>{reg.full_name}</td>
                              <td>{reg.email}</td>
                              <td>{reg.course_name || reg.course_code || "-"}</td>
                              <td>
                                <span className={`status-pill ${reg.status}`}>
                                  {reg.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
