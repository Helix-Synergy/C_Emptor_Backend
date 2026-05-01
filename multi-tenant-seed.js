const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");

dotenv.config();

const User = require("./models/User");
const Customer = require("./models/Customer");

async function seed() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected.");

    // Clear existing data (Optional, but good for clean slate)
    await User.deleteMany({});
    await Customer.deleteMany({});

    const password = "password123";

    const companies = [
      { name: "Helix Company", adminEmail: "admin@helix.com", employeeEmail: "emp@helix.com" },
      { name: "Infosys Company", adminEmail: "admin@infosys.com", employeeEmail: "emp@infosys.com" },
      { name: "Sree Company", adminEmail: "admin@sree.com", employeeEmail: "emp@sree.com" },
    ];

    for (const company of companies) {
      console.log(`Seeding data for ${company.name}...`);

      // Create Admin
      const admin = await User.create({
        name: `${company.name} Admin`,
        email: company.adminEmail,
        password: password,
        role: "admin",
        tenantCompany: company.name,
      });

      // Create Employee
      const employee = await User.create({
        name: `${company.name} Employee`,
        email: company.employeeEmail,
        password: password,
        role: "employee",
        tenantCompany: company.name,
        createdBy: admin._id,
      });

      // Create some Leads (Customers)
      await Customer.create([
        {
          name: `${company.name} Lead 1`,
          phone: "1234567890",
          email: `lead1@${company.name.toLowerCase().replace(" ", "")}.test`,
          status: "New",
          priority: "High",
          tenantCompany: company.name,
          createdBy: admin._id,
        },
        {
          name: `${company.name} Lead 2`,
          phone: "0987654321",
          email: `lead2@${company.name.toLowerCase().replace(" ", "")}.test`,
          status: "Contacted",
          priority: "Medium",
          assignedTo: employee._id,
          assignedAt: new Date(),
          tenantCompany: company.name,
          createdBy: admin._id,
        }
      ]);

      console.log(`Done seeding ${company.name}.`);
    }

    console.log("SUCCESS: Multi-tenant database seeded.");
    process.exit(0);
  } catch (err) {
    console.error("FAILURE:", err.message);
    process.exit(1);
  }
}

seed();
