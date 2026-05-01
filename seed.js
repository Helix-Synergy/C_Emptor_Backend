const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");
const Customer = require("./models/Customer");

dotenv.config();

const seedDB = async () => {
  try {
    console.log("Connecting to DB...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected.");

    // Clear existing data
    console.log("Clearing existing users and customers...");
    await User.deleteMany({});
    await Customer.deleteMany({});
    console.log("Data cleared.");

    // Create Admin
    console.log("Creating System Admin...");
    const admin = await User.create({
      name: "System Admin",
      email: "admin@cemptor.com",
      password: "adminpassword123",
      role: "admin",
      phone: "9876543210",
    });

    // Create Employees
    console.log("Creating Employees...");
    const emp1 = await User.create({
      name: "John Doe",
      email: "john@cemptor.com",
      password: "password123",
      role: "employee",
      phone: "1112223333",
      createdBy: admin._id,
    });

    const emp2 = await User.create({
      name: "Jane Smith",
      email: "jane@cemptor.com",
      password: "password123",
      role: "employee",
      phone: "4445556666",
      createdBy: admin._id,
    });

    // Create Sample Leads (Customers)
    console.log("Creating Sample Leads...");
    await Customer.create([
      {
        name: "Alice Johnson",
        email: "alice@example.com",
        phone: "5550001111",
        company: "Tech Corp",
        source: "Website",
        status: "New",
        priority: "High",
        createdBy: admin._id,
      },
      {
        name: "Bob Wilson",
        email: "bob@wilson.com",
        phone: "5550002222",
        company: "Wilson & Sons",
        source: "Referral",
        status: "Contacted",
        priority: "Medium",
        assignedTo: emp1._id,
        assignedAt: new Date(),
        createdBy: admin._id,
      },
      {
        name: "Charlie Brown",
        email: "charlie@peanuts.com",
        phone: "5550003333",
        source: "Cold Call",
        status: "Follow-up",
        priority: "Low",
        assignedTo: emp2._id,
        assignedAt: new Date(),
        createdBy: admin._id,
      },
      {
        name: "David Miller",
        email: "david@miller.io",
        phone: "5550004444",
        company: "Miller Softwares",
        source: "Social Media",
        status: "Negotiation",
        priority: "High",
        assignedTo: emp1._id,
        assignedAt: new Date(),
        createdBy: admin._id,
      },
      {
        name: "Eve Green",
        email: "eve@nature.org",
        phone: "5550005555",
        source: "Email",
        status: "New",
        priority: "Medium",
        createdBy: admin._id,
      }
    ]);

    console.log("✅ Database seeded successfully!");
    console.log("--------------------------------");
    console.log("Admin: admin@cemptor.com / adminpassword123");
    console.log("Emp 1: john@cemptor.com / password123");
    console.log("Emp 2: jane@cemptor.com / password123");
    console.log("--------------------------------");

    process.exit();
  } catch (error) {
    console.error("❌ SEED ERROR:", error.message);
    process.exit(1);
  }
};

seedDB();

