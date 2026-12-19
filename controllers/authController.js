const jwt = require("jsonwebtoken");
const User = require("../models/User");

const getCompanyDetails = (email) => {
  if (!email || !email.includes("@")) return { domain: "unknown", name: "Default Company" };
  
  const domain = email.split("@")[1].toLowerCase();
  
  // Extract name from domain (e.g., "helix.com" -> "Helix")
  let companyName = domain.split(".")[0];
  companyName = companyName.charAt(0).toUpperCase() + companyName.slice(1);
  
  return {
    domain: domain,
    name: companyName + " Company"
  };
};

const generateToken = (user) => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters.");
  }
  return jwt.sign(
    { 
      _id: user._id, 
      email: user.email, 
      role: user.role, 
      name: user.name,
      tenantCompany: user.tenantCompany 
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// POST /api/auth/register  — User signs up or Admin registers a new employee
async function register(req, res) {
  try {
    const { name, email, password, phone } = req.body || {};
    const emailLower = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLower) ||
        typeof password !== "string" || password.length < 12 || password.length > 128) {
      return res.status(400).json({ message: "Provide a valid name, email and a password of 12–128 characters." });
    }
    const exists = await User.findOne({ email: emailLower });
    if (exists) return res.status(409).json({ message: "Email already registered." });

    const company = getCompanyDetails(emailLower);

    const user = await User.create({
      name: name.trim(),
      email: emailLower,
      password, // Will be hashed by User model pre-save hook
      // Public signup must never accept a client-supplied privileged role.
      role: "employee",
      phone: phone || "",
      createdBy: req.user?._id || null,
      tenantCompany: company.name,
    });

    const token = generateToken(user);
    return res.status(201).json({ 
      message: "User created successfully.", 
      token, 
      user 
    });
  } catch (error) {
    console.error("Registration error:", error);
    console.error("Authentication request failed:", error.message);
    return res.status(500).json({ message: "Unable to complete authentication request." });
  }
}

// POST /api/auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password?.trim()) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return res.status(401).json({ message: "Invalid email or password." });
    
    if (!user.isActive) {
      return res.status(403).json({ message: "Account is deactivated. Contact admin." });
    }

    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ message: "Invalid email or password." });

    const token = generateToken(user);
    return res.status(200).json({ message: "Login successful.", token, user });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: error.message });
  }
}

// GET /api/auth/me
async function getMe(req, res) {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found." });
    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// PUT /api/auth/change-password
async function changePassword(req, res) {
  try {
    const { oldPassword, newPassword } = req.body;
    if (typeof oldPassword !== "string" || !oldPassword ||
        typeof newPassword !== "string" || newPassword.length < 12 || newPassword.length > 128) {
      return res.status(400).json({ message: "Current password and a new password of 12–128 characters are required." });
    }
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found." });
    const match = await user.comparePassword(oldPassword);
    if (!match) return res.status(401).json({ message: "Old password is incorrect." });

    user.password = newPassword;
    await user.save();
    return res.status(200).json({ message: "Password updated successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

// PUT /api/auth/update-me
async function updateMe(req, res) {
  try {
    const { name, phone, avatar } = req.body;
    const updates = {};
    if (name) updates.name = name.trim();
    if (phone) updates.phone = phone.trim();
    if (avatar) updates.avatar = avatar;

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    if (!user) return res.status(404).json({ message: "User not found." });

    return res.status(200).json({ message: "Profile updated successfully.", user });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = { register, login, getMe, changePassword, updateMe };

