const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ["lead_assigned", "lead_reassigned", "lead_closed", "follow_up", "general"],
    default: "general",
  },
  relatedCustomer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", default: null },
  isRead: { type: Boolean, default: false },
  tenantCompany: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("Notification", NotificationSchema);
