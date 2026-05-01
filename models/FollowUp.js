const mongoose = require("mongoose");

const FollowUpSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  note: { type: String, required: true },
  nextCallAt: { type: Date, default: null },
  outcome: {
    type: String,
    enum: ["Called", "No Answer", "Callback Requested", "Meeting Scheduled", "Not Interested", "Other"],
    default: "Other",
  },
  tenantCompany: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("FollowUp", FollowUpSchema);
