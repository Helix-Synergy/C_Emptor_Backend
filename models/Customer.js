const mongoose = require("mongoose");

const CustomerSchema = new mongoose.Schema({
  // Basic Info
  name: { type: String, required: true, trim: true },
  email: { type: String, trim: true, default: "" },
  phone: { type: String, required: true, trim: true },
  company: { type: String, trim: true, default: "" },
  address: { type: String, default: "" },
  source: {
    type: String,
    enum: ["Website", "Referral", "Cold Call", "Social Media", "Email", "Walk-in", "Other"],
    default: "Other",
  },
  notes: { type: String, default: "" },

  // Lead Management
  status: {
    type: String,
    enum: ["New", "Contacted", "Follow-up", "Negotiation", "In Progress", "Converted", "Not Interested", "Invalid", "Closed"],
    default: "New",
  },
  priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },

  // Assignment
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  assignedAt: { type: Date, default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

  // Closure
  closureType: { type: String, enum: ["Converted", "Not Interested", "Invalid", ""], default: "" },
  closedAt: { type: Date, default: null },
  closedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

  // Scheduled call
  scheduledCallAt: { type: Date, default: null },
  tenantCompany: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("Customer", CustomerSchema);
