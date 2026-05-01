const express = require("express");
const router = express.Router();
const {
  getEmployees,
  createEmployee,
  updateEmployee,
  deactivateEmployee,
  getDashboardStats,
} = require("../controllers/adminController");
const { authenticate, requireAdmin } = require("../middleware/auth");

router.use(authenticate);

router.get("/stats", requireAdmin, getDashboardStats);
router.get("/employees", getEmployees); // Both Admin and Employee can see colleagues
router.post("/employees", requireAdmin, createEmployee);
router.put("/employees/:id", requireAdmin, updateEmployee);
router.delete("/employees/:id", requireAdmin, deactivateEmployee);

module.exports = router;
