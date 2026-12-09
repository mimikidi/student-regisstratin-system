const express = require("express");
const router = express.Router();

const {
  addDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
} = require("../controllers/departmentController");

const {
  authenticateToken,
  authorizeRole,
} = require("../middleware/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: Departments
 *   description: Admin department management APIs
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Department:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         department_name:
 *           type: string
 *           example: Computer Science
 *         department_code:
 *           type: string
 *           example: CS
 *         description:
 *           type: string
 *           example: Department of Computer Science
 *
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

// Only administrators can manage departments
router.use(authenticateToken, authorizeRole("admin"));

/**
 * @swagger
 * /api/admin/departments:
 *   post:
 *     summary: Add a new department
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - department_name
 *               - department_code
 *             properties:
 *               department_name:
 *                 type: string
 *                 example: Computer Science
 *               department_code:
 *                 type: string
 *                 example: CS
 *               description:
 *                 type: string
 *                 example: Department of Computer Science
 *     responses:
 *       201:
 *         description: Department created successfully
 *       400:
 *         description: Required fields missing
 *       409:
 *         description: Department code already exists
 */
router.post("/", addDepartment);

/**
 * @swagger
 * /api/admin/departments:
 *   get:
 *     summary: Get all departments
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Departments retrieved successfully
 */
router.get("/", getAllDepartments);

/**
 * @swagger
 * /api/admin/departments/{id}:
 *   get:
 *     summary: Get department by ID
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Department retrieved successfully
 *       404:
 *         description: Department not found
 */
router.get("/:id", getDepartmentById);

/**
 * @swagger
 * /api/admin/departments/{id}:
 *   put:
 *     summary: Update department
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - department_name
 *               - department_code
 *             properties:
 *               department_name:
 *                 type: string
 *                 example: Computer Science and IT
 *               department_code:
 *                 type: string
 *                 example: CSIT
 *               description:
 *                 type: string
 *                 example: Updated department description
 *     responses:
 *       200:
 *         description: Department updated successfully
 *       404:
 *         description: Department not found
 */
router.put("/:id", updateDepartment);

/**
 * @swagger
 * /api/admin/departments/{id}:
 *   delete:
 *     summary: Delete department
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Department deleted successfully
 *       404:
 *         description: Department not found
 *       409:
 *         description: Department is referenced by other records
 */
router.delete("/:id", deleteDepartment);

module.exports = router;
