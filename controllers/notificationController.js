const Notification = require("../models/Notification");

// GET /api/notifications — Get my notifications
async function getNotifications(req, res) {
  try {
    const notifications = await Notification.find({ recipient: req.user._id, tenantCompany: req.user.tenantCompany })
      .populate("relatedCustomer", "name phone")
      .sort({ createdAt: -1 })
      .limit(50);
    const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false, tenantCompany: req.user.tenantCompany });
    return res.status(200).json({ notifications, unreadCount });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// PUT /api/notifications/:id/read
async function markRead(req, res) {
  try {
    await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id, tenantCompany: req.user.tenantCompany }, { isRead: true });
    return res.status(200).json({ message: "Marked as read." });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// PUT /api/notifications/read-all
async function markAllRead(req, res) {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false, tenantCompany: req.user.tenantCompany }, { isRead: true });
    return res.status(200).json({ message: "All notifications marked as read." });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = { getNotifications, markRead, markAllRead };
