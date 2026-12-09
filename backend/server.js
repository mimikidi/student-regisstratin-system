const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { swaggerUi, swaggerSpec } = require("./config/swagger");
const pool = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const courseRoutes = require("./routes/courseRoutes");
const courseRegistrationRoutes = require("./routes/courseRegistrationRoutes");
const semesterRoutes = require("./routes/semesterRoutes");
const studentRoutes = require("./routes/studentRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const app = express();

// ===============================
// MIDDLEWARE
// ===============================
app.use(cors());
app.use(express.json());

// ===============================
// SWAGGER DOCUMENTATION
// ===============================
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ===============================
// API ROUTES
// ===============================

// Authentication
app.use("/api/auth", authRoutes);

// Admin dashboard and management
app.use("/api/admin", adminRoutes);

// Admin course management
app.use("/api/courses", courseRoutes);

// Student course registration
app.use("/api/course-registrations", courseRegistrationRoutes);

// Admin semester management
app.use("/api/admin/semesters", semesterRoutes);



app.use("/api/student", studentRoutes);


app.use("/api/admin/departments", departmentRoutes);

// ===============================
// HOME ROUTE
// ===============================
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Student Registration System API is running!",
  });
});

// ===============================
// DATABASE TEST ROUTE
// ===============================
app.get("/api/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS current_time");

    res.status(200).json({
      success: true,
      message: "PostgreSQL connected successfully!",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Database error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// ===============================
// START SERVER
// ===============================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
