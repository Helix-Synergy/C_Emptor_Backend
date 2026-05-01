const User = require("../models/User");
const Customer = require("../models/Customer");
const Notification = require("../models/Notification");

const getCompanyFromEmail = (email) => {
  if (!email || !email.includes("@")) return null;
  const domain = email.split("@")[1].toLowerCase();
  let companyName = domain.split(".")[0];
  companyName = companyName.charAt(0).toUpperCase() + companyName.slice(1);
  return companyName + " Company";
};

// GET /api/admin/employees — List all employees
async function getEmployees(req, res) {
  try {
    const employees = await User.find({ 
      role: { $in: ["employee", "sales"] }, 
      tenantCompany: req.user.tenantCompany 
    }).sort({ createdAt: -1 });
    return res.status(200).json({ employees });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// POST /api/admin/employees — Create employee
async function createEmployee(req, res) {
  try {
    const { name, email, password, phone } = req.body;
    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }
    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(409).json({ message: "Email already registered." });

    const tenantCompany = getCompanyFromEmail(email);
    if (!tenantCompany) {
        return res.status(400).json({ message: "Email domain is not associated with any registered company." });
    }
    if (tenantCompany !== req.user.tenantCompany) {
        return res.status(403).json({ message: "You can only create employees for your own company." });
    }

    const employee = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: "employee",
      phone: phone || "",
      createdBy: req.user._id,
      tenantCompany,
    });
    return res.status(201).json({ message: "Employee created.", employee });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// PUT /api/admin/employees/:id — Update employee
async function updateEmployee(req, res) {
  try {
    const { name, phone, isActive } = req.body;
    const employee = await User.findOneAndUpdate(
      { _id: req.params.id, tenantCompany: req.user.tenantCompany },
      { name, phone, isActive },
      { new: true }
    );
    if (!employee) return res.status(404).json({ message: "Employee not found." });
    return res.status(200).json({ message: "Employee updated.", employee });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// DELETE /api/admin/employees/:id — Deactivate employee
async function deactivateEmployee(req, res) {
  try {
    const employee = await User.findOneAndUpdate(
      { _id: req.params.id, tenantCompany: req.user.tenantCompany },
      { isActive: false },
      { new: true }
    );
    if (!employee) return res.status(404).json({ message: "Employee not found." });
    return res.status(200).json({ message: "Employee deactivated.", employee });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// GET /api/admin/stats — Dashboard aggregated stats
async function getDashboardStats(req, res) {
  try {
    const companyFilter = { tenantCompany: req.user.tenantCompany };
    const totalCustomers = await Customer.countDocuments(companyFilter);
    const totalEmployees = await User.countDocuments({ role: { $in: ["employee", "sales"] }, ...companyFilter });

    const byStatus = await Customer.aggregate([
      { $match: companyFilter },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const byEmployee = await Customer.aggregate([
      { $match: { assignedTo: { $ne: null }, ...companyFilter } },
      { $group: { _id: "$assignedTo", count: { $sum: 1 } } },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "employee",
        },
      },
      { $unwind: "$employee" },
      {
        $project: {
          _id: 0,
          employeeId: "$_id",
          name: "$employee.name",
          email: "$employee.email",
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);

    const converted = await Customer.countDocuments({ closureType: "Converted", ...companyFilter });
    const notInterested = await Customer.countDocuments({ closureType: "Not Interested", ...companyFilter });
    const invalid = await Customer.countDocuments({ closureType: "Invalid", ...companyFilter });

    return res.status(200).json({
      totalCustomers,
      totalEmployees,
      converted,
      notInterested,
      invalid,
      byStatus,
      byEmployee,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = { getEmployees, createEmployee, updateEmployee, deactivateEmployee, getDashboardStats };
