const pool = require("../config/db");

// 1. GET STUDENT PROFILE
exports.getStudentProfile = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         s.id AS student_id,
         u.id AS user_id,
         u.full_name,
         u.email,
         s.student_number,
         s.phone,
         s.gender,
         s.date_of_birth,
         s.address,
         d.department_name,
         s.enrollment_date
       FROM students s
       JOIN users u ON s.user_id = u.id
       LEFT JOIN departments d ON s.department_id = d.id
       WHERE u.id = $1`,
      [req.user.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student profile retrieved successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Student profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve student profile",
    });
  }
};

// 2. GET AVAILABLE COURSES
exports.getAvailableCourses = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         c.id AS course_id,
         c.course_code,
         c.course_name,
         c.description,
         c.credit_hours,
         d.department_name
       FROM courses c
       LEFT JOIN departments d ON c.department_id = d.id
       ORDER BY c.course_name ASC`,
    );

    return res.status(200).json({
      success: true,
      message: "Available courses retrieved successfully",
      data: result.rows,
    });
  } catch (error) {
    console.error("Available courses error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve available courses",
    });
  }
};

// 3. GET ALL SEMESTERS
exports.getAvailableSemesters = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         id,
         semester_name,
         academic_year,
         start_date,
         end_date
       FROM semesters
       ORDER BY start_date DESC`,
    );

    return res.status(200).json({
      success: true,
      message: "Available semesters retrieved successfully",
      data: result.rows,
    });
  } catch (error) {
    console.error("Available semesters error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve semesters",
    });
  }
};
