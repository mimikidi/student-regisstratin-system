const pool = require("../config/db");

// STUDENT REGISTERS FOR A COURSE
exports.registerCourse = async (req, res) => {
  try {
    const { course_id, semester_id } = req.body;

    // Validate request body
    if (!course_id || !semester_id) {
      return res.status(400).json({
        success: false,
        message: "Course ID and Semester ID are required",
      });
    }

    // Get student ID using logged-in user's ID
    const studentResult = await pool.query(
      "SELECT id FROM students WHERE user_id = $1",
      [req.user.id],
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const student_id = studentResult.rows[0].id;

    // Check whether course exists
    const courseResult = await pool.query(
      "SELECT id FROM courses WHERE id = $1",
      [course_id],
    );

    if (courseResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Check whether semester exists
    const semesterResult = await pool.query(
      "SELECT id FROM semesters WHERE id = $1",
      [semester_id],
    );

    if (semesterResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Semester not found",
      });
    }

    // Register student for course
    const result = await pool.query(
      `INSERT INTO registrations
       (student_id, course_id, semester_id, status, registration_date)
       VALUES ($1, $2, $3, 'pending', CURRENT_DATE)
       RETURNING *`,
      [student_id, course_id, semester_id],
    );

    return res.status(201).json({
      success: true,
      message: "Course registration submitted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Course registration error:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "You have already registered for this course in this semester",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Course registration failed",
    });
  }
};

// STUDENT VIEWS THEIR OWN REGISTRATIONS
exports.getMyRegistrations = async (req, res) => {
  try {
    const studentResult = await pool.query(
      "SELECT id FROM students WHERE user_id = $1",
      [req.user.id],
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const student_id = studentResult.rows[0].id;

    const result = await pool.query(
      `SELECT
         r.id AS registration_id,
         c.course_code,
         c.course_name,
         c.credit_hours,
         s.semester_name,
         s.academic_year,
         r.status,
         r.registration_date
       FROM registrations r
       JOIN courses c ON r.course_id = c.id
       JOIN semesters s ON r.semester_id = s.id
       WHERE r.student_id = $1
       ORDER BY r.registration_date DESC`,
      [student_id],
    );

    return res.status(200).json({
      success: true,
      message: "Your course registrations retrieved successfully",
      data: result.rows,
    });
  } catch (error) {
    console.error("Get registrations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve course registrations",
    });
  }
};
