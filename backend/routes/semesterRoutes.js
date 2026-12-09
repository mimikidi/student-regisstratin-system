const express = require("express");
const router = express.Router();

const {
  createSemester,
  getAllSemesters,
  updateSemester,
  deleteSemester,
} = require("../controllers/semesterController");

const {
  authenticateToken,
  authorizeRole,
} = require("../middleware/authMiddleware");

/**
 * @swagger
 * /api/admin/semesters:
 *   post:
 *     summary: Create a semester
 *     tags: [Semesters]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               semester_name:
 *                 type: string
 *                 example: Semester 1
 *               academic_year:
 *                 type: string
 *                 example: 2026/2027
 *               start_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-11-01"
 *               end_date:
 *                 type: string
 *                 format: date
 *                 example: "2027-03-30"
 *     responses:
 *       201:
 *         description: Semester created successfully
 */
router.post("/", createSemester);
router.use(authenticateToken, authorizeRole("admin"));

router.get("/", getAllSemesters);
router.put("/:id", updateSemester);
router.delete("/:id", deleteSemester);

module.exports = router;
