const pool = require("../config/db");

// 1. GET ALL COURSES
exports.getAllCourses = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        c.id AS course_id,
        c.course_code,
        c.course_name,
        c.description,
        c.credit_hours,
        c.department_id,
        d.department_name
      FROM courses c
      LEFT JOIN departments d ON c.department_id = d.id
      ORDER BY c.id DESC
    `);

    return res.status(200).json({
      success: true,
      message: "Courses retrieved successfully",
      data: result.rows,
    });
  } catch (error) {
    console.error("Get courses error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve courses",
    });
  }
};

// 2. ADD NEW COURSE
exports.addCourse = async (req, res) => {
  try {
    const {
      course_code,
      course_name,
      description,
      credit_hours,
      department_id,
    } = req.body;

    if (
      !course_code ||
      !course_name ||
      credit_hours === undefined ||
      credit_hours === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Course code, course name, and credit hours are required",
      });
    }

    const credits = Number(credit_hours);

    if (!Number.isInteger(credits) || credits <= 0) {
      return res.status(400).json({
        success: false,
        message: "Credit hours must be a positive integer",
      });
    }

    const result = await pool.query(
      `INSERT INTO courses
       (course_code, course_name, description, credit_hours, department_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        course_code.trim(),
        course_name.trim(),
        description || null,
        credits,
        department_id || null,
      ],
    );

    return res.status(201).json({
      success: true,
      message: "Course added successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Add course error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Course code already exists",
      });
    }

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to add course",
    });
  }
};

// 3. UPDATE COURSE
exports.updateCourse = async (req, res) => {
  try {
    const {
      course_id,
      course_code,
      course_name,
      description,
      credit_hours,
      department_id,
    } = req.body;

    if (
      !course_id ||
      !course_code ||
      !course_name ||
      credit_hours === undefined ||
      credit_hours === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Course ID, code, name, and credit hours are required",
      });
    }

    const credits = Number(credit_hours);

    if (!Number.isInteger(credits) || credits <= 0) {
      return res.status(400).json({
        success: false,
        message: "Credit hours must be a positive integer",
      });
    }

    const result = await pool.query(
      `UPDATE courses
       SET course_code = $1,
           course_name = $2,
           description = $3,
           credit_hours = $4,
           department_id = $5
       WHERE id = $6
       RETURNING *`,
      [
        course_code.trim(),
        course_name.trim(),
        description || null,
        credits,
        department_id || null,
        course_id,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Update course error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Course code already exists",
      });
    }

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update course",
    });
  }
};

// 4. DELETE COURSE
exports.deleteCourse = async (req, res) => {
  try {
    const { course_id } = req.body;

    if (!course_id) {
      return res.status(400).json({
        success: false,
        message: "Course ID is required",
      });
    }

    const result = await pool.query(
      "DELETE FROM courses WHERE id = $1 RETURNING *",
      [course_id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Delete course error:", error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "Cannot delete course because registrations exist for it",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete course",
    });
  }
};
