const mongoose = require("mongoose");

const ReassignSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
  fromEmployee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  toEmployee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  reason: { type: String, required: true },
  reassignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  tenantCompany: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("Reassign", ReassignSchema);
