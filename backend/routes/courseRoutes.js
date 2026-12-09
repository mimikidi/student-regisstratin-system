const express = require("express");
const router = express.Router();

const {
  getAllCourses,
  addCourse,
  updateCourse,
  deleteCourse,
} = require("../controllers/courseController");

const {
  authenticateToken,
  authorizeRole,
} = require("../middleware/authMiddleware");

// Only authenticated administrators can manage courses
router.use(authenticateToken, authorizeRole("admin"));

// GET all courses
router.get("/", getAllCourses);

// ADD a new course
router.post("/", addCourse);

// UPDATE a course
router.put("/", updateCourse);

// DELETE a course
router.delete("/", deleteCourse);

module.exports = router;
