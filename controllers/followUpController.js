const FollowUp = require("../models/FollowUp");
const Customer = require("../models/Customer");

// GET /api/customers/:id/followups
async function getFollowUps(req, res) {
  try {
    const followUps = await FollowUp.find({ customer: req.params.id, tenantCompany: req.user.tenantCompany })
      .populate("employee", "name email")
      .sort({ createdAt: -1 });
    return res.status(200).json({ followUps });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// POST /api/customers/:id/followups
async function addFollowUp(req, res) {
  try {
    const { note, nextCallAt, outcome } = req.body;
    if (!note?.trim()) return res.status(400).json({ message: "Note is required." });

    const customer = await Customer.findOne({ _id: req.params.id, tenantCompany: req.user.tenantCompany });
    if (!customer) return res.status(404).json({ message: "Customer not found." });

    const followUp = await FollowUp.create({
      customer: req.params.id,
      employee: req.user._id,
      note: note.trim(),
      nextCallAt: nextCallAt || null,
      outcome: outcome || "Other",
      tenantCompany: req.user.tenantCompany,
    });

    // Update scheduled call if provided
    if (nextCallAt) {
      await Customer.findOneAndUpdate({ _id: req.params.id, tenantCompany: req.user.tenantCompany }, { scheduledCallAt: nextCallAt });
    }

    const populated = await followUp.populate("employee", "name email");
    return res.status(201).json({ message: "Follow-up added.", followUp: populated });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = { getFollowUps, addFollowUp };
