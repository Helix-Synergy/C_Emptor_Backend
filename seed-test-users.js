const mongoose = require("mongoose");
const User = require("./models/User");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

const seedUsers = [
  {
    name: "Helix Admin",
    email: "admin@helix.com",
    password: "admin",
    role: "admin",
    tenantCompany: "Helix Company"
  },
  {
    name: "Nani Helix",
    email: "nani@helix.com",
    password: "admin", // Using 'admin' as requested for example
    role: "employee",
    tenantCompany: "Helix Company"
  },
  {
    name: "Infosys Admin",
    email: "admin@infosys.com",
    password: "admin",
    role: "admin",
    tenantCompany: "Infosys Company"
  },
  {
    name: "Nani Infosys",
    email: "nani@infosys.com",
    password: "admin",
    role: "employee",
    tenantCompany: "Infosys Company"
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB for seeding...");

    for (const u of seedUsers) {
      const exists = await User.findOne({ email: u.email });
      if (exists) {
        console.log(`User ${u.email} already exists, skipping...`);
        continue;
      }
      await User.create(u);
      console.log(`Created user: ${u.email} (${u.role}) for ${u.tenantCompany}`);
    }

    console.log("Seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
}

seed();
