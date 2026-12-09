const express = require("express");
const router = express.Router();

const controller = require("../controllers/courseRegistrationController");

const {
  authenticateToken,
  authorizeRole,
} = require("../middleware/authMiddleware");

// Only logged-in students can register for courses
router.post(
  "/",
  authenticateToken,
  authorizeRole("student"),
  controller.registerCourse,
);

// Students can view their own registrations
router.get(
  "/my",
  authenticateToken,
  authorizeRole("student"),
  controller.getMyRegistrations,
);

module.exports = router;
