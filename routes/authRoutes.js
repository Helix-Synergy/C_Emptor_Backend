const express = require("express");
const router = express.Router();
const { register, login, getMe, changePassword, updateMe } = require("../controllers/authController");
const { authenticate } = require("../middleware/auth");

router.post("/login", login);
router.post("/register", register); // Allow public registration (tenant domain restricted in controller)
router.get("/me", authenticate, getMe);
router.put("/change-password", authenticate, changePassword);
router.put("/update-me", authenticate, updateMe);

module.exports = router;
