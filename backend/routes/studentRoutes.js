const express = require("express");
const router = express.Router();

const {
  authenticateToken,
  authorizeRole,
} = require("../middleware/authMiddleware");

const {
  getStudentProfile,
  getAvailableCourses,
  getAvailableSemesters,
} = require("../controllers/studentController");

const {
  registerCourse,
  getMyRegistrations,
} = require("../controllers/courseRegistrationController");

// All routes require student authentication
router.use(authenticateToken, authorizeRole("student"));

// GET student profile
router.get("/profile", getStudentProfile);

// GET available courses
router.get("/courses", getAvailableCourses);

// GET available semesters
router.get("/semesters", getAvailableSemesters);

// POST register for a course
router.post("/registrations", registerCourse);

// GET my course registrations
router.get("/registrations", getMyRegistrations);

module.exports = router;
