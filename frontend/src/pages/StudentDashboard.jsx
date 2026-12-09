import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, ClipboardList, User } from "lucide-react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Loading from "../components/Loading";
import api from "../services/api";
import {
  getCurrentUser,
  getUserPermissions,
  hasPermission,
} from "../services/authService";
import "../styles/Dashboard.css";

const SIDEBAR_ITEMS = [
  { id: "profile", label: "My Profile", icon: User },
  { id: "courses", label: "Available Courses", icon: BookOpen },
  { id: "registrations", label: "My Registrations", icon: ClipboardList },
];

function StudentDashboard() {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const permissions = getUserPermissions(currentUser);
  const canRegisterCourse = hasPermission(
    "student:register_course",
    currentUser,
  );

  const [activeTab, setActiveTab] = useState("profile");
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [selectedSemesterId, setSelectedSemesterId] = useState("");
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submittingCourseId, setSubmittingCourseId] = useState(null);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [profileRes, coursesRes, semestersRes, registrationsRes] =
          await Promise.all([
            api.get("/student/profile"),
            api.get("/student/courses"),
            api.get("/student/semesters"),
            api.get("/student/registrations"),
          ]);

        if (!isMounted) return;
        const loadedSemesters = semestersRes.data?.data || [];
        setProfile(profileRes.data?.data || null);
        setCourses(coursesRes.data?.data || []);
        setSemesters(loadedSemesters);
        if (loadedSemesters.length > 0) {
          setSelectedSemesterId(String(loadedSemesters[0].id));
        }
        setRegistrations(registrationsRes.data?.data || []);
      } catch (err) {
        if (!isMounted) return;
        if (err.response?.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        setError(
          err.response?.data?.message ||
            "Unable to load student dashboard data.",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleRegisterCourse = async (courseId) => {
    if (!canRegisterCourse) {
      setError("You do not have permission to register for courses.");
      return;
    }

    if (!selectedSemesterId) {
      setError("Please select a semester before registering.");
      return;
    }

    try {
      setError("");
      setActionMessage("");
      setSubmittingCourseId(courseId);

      const response = await api.post("/student/registrations", {
        course_id: Number(courseId),
        semester_id: Number(selectedSemesterId),
      });

      const refreshed = await api.get("/student/registrations");
      setRegistrations(refreshed.data?.data || []);
      setActionMessage(
        response.data?.message || "Course registration submitted successfully.",
      );
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      setError(
        err.response?.data?.message || "Failed to register for course.",
      );
    } finally {
      setSubmittingCourseId(null);
    }
  };

  return (
    <div className="dashboard-layout">
      <Navbar title="Student Portal" />

      <div className="dashboard-body">
        <Sidebar
          items={SIDEBAR_ITEMS}
          activeItem={activeTab}
          onSelect={setActiveTab}
        />

        <main className="dashboard-content">
          <div className="dashboard-header">
            <h1>Welcome, {profile?.full_name || currentUser?.full_name}</h1>
            <p>Manage your academic profile and course registrations</p>
          </div>

          {error && <p className="dashboard-error">{error}</p>}
          {actionMessage && <p className="dashboard-success">{actionMessage}</p>}

          {loading ? (
            <Loading message="Loading your dashboard..." />
          ) : (
            <>
              {activeTab === "profile" && (
                <section className="dashboard-card">
                  <h2>Student Profile</h2>
                  <div className="info-grid">
                    <div className="info-item">
                      <span>Full Name</span>
                      <strong>
                        {profile?.full_name || currentUser?.full_name || "-"}
                      </strong>
                    </div>
                    <div className="info-item">
                      <span>Email</span>
                      <strong>
                        {profile?.email || currentUser?.email || "-"}
                      </strong>
                    </div>
                    <div className="info-item">
                      <span>Student Number</span>
                      <strong>{profile?.student_number || "-"}</strong>
                    </div>
                    <div className="info-item">
                      <span>Department</span>
                      <strong>{profile?.department_name || "Unassigned"}</strong>
                    </div>
                    <div className="info-item">
                      <span>Phone</span>
                      <strong>{profile?.phone || "-"}</strong>
                    </div>
                    <div className="info-item">
                      <span>Role</span>
                      <strong>{currentUser?.role || "student"}</strong>
                    </div>
                  </div>

                  <div className="permissions-section">
                    <span>Permissions</span>
                    <div className="permissions-list">
                      {permissions.map((perm) => (
                        <span key={perm} className="permission-badge">
                          {perm}
                        </span>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {activeTab === "courses" && (
                <section className="dashboard-card">
                  <div className="card-toolbar">
                    <h2>Available Courses ({courses.length})</h2>
                    {canRegisterCourse && (
                      <div className="semester-picker">
                        <label htmlFor="semester-select">Semester:</label>
                        <select
                          id="semester-select"
                          value={selectedSemesterId}
                          onChange={(e) =>
                            setSelectedSemesterId(e.target.value)
                          }
                        >
                          {semesters.length === 0 ? (
                            <option value="">No semesters available</option>
                          ) : (
                            semesters.map((sem) => (
                              <option key={sem.id} value={sem.id}>
                                {sem.semester_name} ({sem.academic_year})
                              </option>
                            ))
                          )}
                        </select>
                      </div>
                    )}
                  </div>

                  {courses.length === 0 ? (
                    <p className="empty-state">No courses available right now.</p>
                  ) : (
                    <div className="table-wrapper">
                      <table className="dashboard-table">
                        <thead>
                          <tr>
                            <th>Code</th>
                            <th>Course Name</th>
                            <th>Credit Hours</th>
                            <th>Department</th>
                            {canRegisterCourse && <th>Action</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {courses.map((course) => (
                            <tr key={course.course_id || course.course_code}>
                              <td>{course.course_code}</td>
                              <td>{course.course_name}</td>
                              <td>{course.credit_hours}</td>
                              <td>{course.department_name || "-"}</td>
                              {canRegisterCourse && (
                                <td>
                                  <button
                                    type="button"
                                    className="action-button"
                                    disabled={
                                      !selectedSemesterId ||
                                      submittingCourseId === course.course_id
                                    }
                                    onClick={() =>
                                      handleRegisterCourse(course.course_id)
                                    }
                                  >
                                    {submittingCourseId === course.course_id
                                      ? "Registering..."
                                      : "Register"}
                                  </button>
                                </td>
                              )}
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
                  <h2>My Course Registrations ({registrations.length})</h2>
                  {registrations.length === 0 ? (
                    <p className="empty-state">
                      You have not registered for any courses yet.
                    </p>
                  ) : (
                    <div className="table-wrapper">
                      <table className="dashboard-table">
                        <thead>
                          <tr>
                            <th>Course</th>
                            <th>Semester</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {registrations.map((reg) => (
                            <tr key={reg.registration_id || reg.id}>
                              <td>{reg.course_name || reg.course_code}</td>
                              <td>{reg.semester_name || "-"}</td>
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

export default StudentDashboard;
