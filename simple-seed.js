const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");

dotenv.config();

// Define schema directly to avoid import issues for the seed
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "employee"], default: "employee" },
  isActive: { type: Boolean, default: true },
});

const User = mongoose.models.User || mongoose.model("User", UserSchema);

async function seed() {
  try {
    console.log("Connecting...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected.");
    
    await User.deleteMany({ email: "admin@cemptor.com" });
    
    const hashedPassword = await bcrypt.hash("adminpassword123", 10);
    
    const admin = new User({
      name: "System Admin",
      email: "admin@cemptor.com",
      password: hashedPassword,
      role: "admin",
      isActive: true
    });
    
    await admin.save();
    console.log("SUCCESS: Admin created.");
    process.exit(0);
  } catch (err) {
    console.error("FAILURE:", err.message);
    process.exit(1);
  }
}

seed();
