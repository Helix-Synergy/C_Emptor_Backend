const Customer = require("../models/Customer");
const User = require("../models/User");
const Reassign = require("../models/Reassign");
const Notification = require("../models/Notification");

// helper: create a notification
async function notify(recipient, title, message, type, tenantCompany, customerId = null) {
  await Notification.create({ recipient, title, message, type, tenantCompany, relatedCustomer: customerId });
}

// GET /api/customers — Admin: all | Employee: assigned to them
async function getCustomers(req, res) {
  try {
    const filter = { tenantCompany: req.user.tenantCompany };
    if (req.user.role === "employee" || req.user.role === "sales") {
      filter.assignedTo = req.user._id;
    }

    const { status, priority, search } = req.query;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
      ];
    }

    const customers = await Customer.find(filter)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({ customers });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// GET /api/customers/:id
async function getCustomerById(req, res) {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, tenantCompany: req.user.tenantCompany })
      .populate("assignedTo", "name email phone")
      .populate("createdBy", "name email")
      .populate("closedBy", "name email");
    if (!customer) return res.status(404).json({ message: "Customer not found." });

    // Employee/Sales can only see their own
    if ((req.user.role === "employee" || req.user.role === "sales") && String(customer.assignedTo?._id) !== String(req.user._id)) {
      return res.status(403).json({ message: "Access denied. You can only view your own assigned leads." });
    }
    return res.status(200).json({ customer });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// POST /api/customers — Create new lead
async function createCustomer(req, res) {
  try {
    const { name, email, phone, company, address, source, notes, priority, assignedTo } = req.body;
    if (!name?.trim() || !phone?.trim()) {
      return res.status(400).json({ message: "Name and phone are required." });
    }

    const customer = await Customer.create({
      name: name.trim(),
      email: email?.trim() || "",
      phone: phone.trim(),
      company: company?.trim() || "",
      address: address?.trim() || "",
      source: source || "Other",
      notes: notes?.trim() || "",
      priority: priority || "Medium",
      assignedTo: assignedTo || null,
      assignedAt: assignedTo ? new Date() : null,
      createdBy: req.user._id,
      tenantCompany: req.user.tenantCompany,
    });

    if (assignedTo) {
      await notify(
        assignedTo,
        "New Lead Assigned",
        `You have been assigned a new lead: ${name}`,
        "lead_assigned",
        req.user.tenantCompany,
        customer._id
      );
    }

    return res.status(201).json({ message: "Customer created.", customer });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// PUT /api/customers/:id — Update customer info / status
async function updateCustomer(req, res) {
  try {
    const allowed = ["name", "email", "phone", "company", "address", "notes", "status", "priority", "source", "scheduledCallAt"];
    const updates = {};
    allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, tenantCompany: req.user.tenantCompany },
      updates,
      { new: true }
    ).populate("assignedTo", "name email");
    if (!customer) return res.status(404).json({ message: "Customer not found." });

    return res.status(200).json({ message: "Customer updated.", customer });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// POST /api/customers/:id/assign — Admin assigns lead to employee
async function assignLead(req, res) {
  try {
    const { employeeId } = req.body;
    if (!employeeId) return res.status(400).json({ message: "employeeId is required." });

    const employee = await User.findOne({ _id: employeeId, tenantCompany: req.user.tenantCompany });
    if (!employee || employee.role !== "employee") {
      return res.status(404).json({ message: "Employee not found." });
    }

    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, tenantCompany: req.user.tenantCompany },
      { assignedTo: employeeId, assignedAt: new Date(), status: "Contacted" },
      { new: true }
    ).populate("assignedTo", "name email");

    if (!customer) return res.status(404).json({ message: "Customer not found." });

    await notify(
      employeeId,
      "Lead Assigned",
      `You have been assigned lead: ${customer.name}`,
      "lead_assigned",
      req.user.tenantCompany,
      customer._id
    );

    return res.status(200).json({ message: "Lead assigned.", customer });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// POST /api/customers/:id/reassign — Employee or Admin reassigns to another employee
async function reassignLead(req, res) {
  try {
    const { toEmployeeId, reason } = req.body;
    if (!toEmployeeId || !reason?.trim()) {
      return res.status(400).json({ message: "toEmployeeId and reason are required." });
    }

    const customer = await Customer.findOne({ _id: req.params.id, tenantCompany: req.user.tenantCompany });
    if (!customer) return res.status(404).json({ message: "Customer not found." });

    const fromEmployeeId = customer.assignedTo;

    // Log reassignment history
    await Reassign.create({
      customer: customer._id,
      fromEmployee: fromEmployeeId,
      toEmployee: toEmployeeId,
      reason: reason.trim(),
      reassignedBy: req.user._id,
      tenantCompany: req.user.tenantCompany,
    });

    customer.assignedTo = toEmployeeId;
    customer.assignedAt = new Date();
    customer.status = "New";
    await customer.save();

    // Notify new employee
    await notify(
      toEmployeeId,
      "Lead Reassigned to You",
      `Lead "${customer.name}" has been reassigned to you. Reason: ${reason}`,
      "lead_reassigned",
      req.user.tenantCompany,
      customer._id
    );

    return res.status(200).json({ message: "Lead reassigned successfully.", customer });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// POST /api/customers/:id/close — Employee closes a lead
async function closeLead(req, res) {
  try {
    const { closureType, notes } = req.body;
    const validTypes = ["Converted", "Not Interested", "Invalid"];
    if (!closureType || !validTypes.includes(closureType)) {
      return res.status(400).json({ message: "Valid closureType is required: Converted | Not Interested | Invalid" });
    }

    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, tenantCompany: req.user.tenantCompany },
      {
        status: "Closed",
        closureType,
        closedAt: new Date(),
        closedBy: req.user._id,
        ...(notes ? { notes } : {}),
      },
      { new: true }
    );
    if (!customer) return res.status(404).json({ message: "Customer not found." });

    // Notify admin(s) of ONLY that company
    const admins = await User.find({ role: "admin", tenantCompany: req.user.tenantCompany });
    for (const admin of admins) {
      await notify(
        admin._id,
        "Lead Closed",
        `Employee ${req.user.name} closed lead "${customer.name}" as ${closureType}`,
        "lead_closed",
        req.user.tenantCompany,
        customer._id
      );
    }

    return res.status(200).json({ message: "Lead closed.", customer });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// GET /api/customers/:id/history — Reassignment history for a lead
async function getReassignHistory(req, res) {
  try {
    const history = await Reassign.find({ customer: req.params.id, tenantCompany: req.user.tenantCompany })
      .populate("fromEmployee", "name email")
      .populate("toEmployee", "name email")
      .populate("reassignedBy", "name email")
      .sort({ createdAt: -1 });
    return res.status(200).json({ history });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  assignLead,
  reassignLead,
  closeLead,
  getReassignHistory,
};
