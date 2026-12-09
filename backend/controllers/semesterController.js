const pool = require("../config/db");

// CREATE SEMESTER
exports.createSemester = async (req, res) => {
  try {
    const { semester_name, academic_year, start_date, end_date } = req.body;

    if (!semester_name || !academic_year || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: "All semester fields are required",
      });
    }

    if (new Date(end_date) <= new Date(start_date)) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date",
      });
    }

    const result = await pool.query(
      `INSERT INTO semesters
       (semester_name, academic_year, start_date, end_date)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [semester_name, academic_year, start_date, end_date],
    );

    res.status(201).json({
      success: true,
      message: "Semester created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This semester already exists for this academic year",
      });
    }

    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to create semester",
    });
  }
};

// GET ALL SEMESTERS
exports.getAllSemesters = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM semesters ORDER BY start_date DESC",
    );

    res.status(200).json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to get semesters",
    });
  }
};

// UPDATE SEMESTER
exports.updateSemester = async (req, res) => {
  try {
    const { id } = req.params;
    const { semester_name, academic_year, start_date, end_date } = req.body;

    if (!semester_name || !academic_year || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: "All semester fields are required",
      });
    }

    if (new Date(end_date) <= new Date(start_date)) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date",
      });
    }

    const result = await pool.query(
      `UPDATE semesters
       SET semester_name = $1,
           academic_year = $2,
           start_date = $3,
           end_date = $4
       WHERE id = $5
       RETURNING *`,
      [semester_name, academic_year, start_date, end_date, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Semester not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Semester updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(error.code === "23505" ? 409 : 500).json({
      success: false,
      message:
        error.code === "23505"
          ? "This semester already exists for this academic year"
          : "Failed to update semester",
    });
  }
};

// DELETE SEMESTER
exports.deleteSemester = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM semesters WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Semester not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Semester deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(error.code === "23503" ? 409 : 500).json({
      success: false,
      message:
        error.code === "23503"
          ? "Cannot delete a semester that has registrations"
          : "Failed to delete semester",
    });
  }
};
