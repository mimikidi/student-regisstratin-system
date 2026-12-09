const pool = require("../config/db");

// 1. ADD DEPARTMENT
exports.addDepartment = async (req, res) => {
  try {
    const { department_name, department_code, description } = req.body;

    if (!department_name || !department_code) {
      return res.status(400).json({
        success: false,
        message: "Department name and code are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO departments
       (department_name, department_code, description)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [
        department_name.trim(),
        department_code.trim().toUpperCase(),
        description || null,
      ],
    );

    return res.status(201).json({
      success: true,
      message: "Department created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Add department error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Department code already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create department",
    });
  }
};

// 2. GET ALL DEPARTMENTS
exports.getAllDepartments = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM departments ORDER BY id DESC",
    );

    return res.status(200).json({
      success: true,
      message: "Departments retrieved successfully",
      data: result.rows,
    });
  } catch (error) {
    console.error("Get departments error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve departments",
    });
  }
};

// 3. GET ONE DEPARTMENT
exports.getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query("SELECT * FROM departments WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Department retrieved successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Get department error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve department",
    });
  }
};

// 4. UPDATE DEPARTMENT
exports.updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { department_name, department_code, description } = req.body;

    if (!department_name || !department_code) {
      return res.status(400).json({
        success: false,
        message: "Department name and code are required",
      });
    }

    const result = await pool.query(
      `UPDATE departments
       SET department_name = $1,
           department_code = $2,
           description = $3
       WHERE id = $4
       RETURNING *`,
      [
        department_name.trim(),
        department_code.trim().toUpperCase(),
        description || null,
        id,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Department updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Update department error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Department code already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update department",
    });
  }
};

// 5. DELETE DEPARTMENT
exports.deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM departments WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Department deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Delete department error:", error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message:
          "Cannot delete department because it is referenced by other records",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete department",
    });
  }
};
