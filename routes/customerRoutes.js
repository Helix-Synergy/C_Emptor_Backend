const express = require("express");
const router = express.Router();
const {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  assignLead,
  reassignLead,
  closeLead,
  getReassignHistory,
} = require("../controllers/customerController");
const { getFollowUps, addFollowUp } = require("../controllers/followUpController");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.get("/", getCustomers);
router.post("/", createCustomer);
router.get("/:id", getCustomerById);
router.put("/:id", updateCustomer);
router.post("/:id/assign", assignLead);
router.post("/:id/reassign", reassignLead);
router.post("/:id/close", closeLead);
router.get("/:id/history", getReassignHistory);
router.get("/:id/followups", getFollowUps);
router.post("/:id/followups", addFollowUp);

module.exports = router;
