const mongoose = require("mongoose");
// Ensure dotenv is loaded even if this file is required before server.js config
require("dotenv").config();

async function ConnectionDB() {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
            console.error("❌ Error: MONGODB_URI is not defined in .env file");
            return;
        }
        
        console.log("📡 Attempting to connect to MongoDB...");
        const Connection = await mongoose.connect(uri);
        
        if (!Connection) {
            console.log("❌ The Database is not connected");
        } else {
            console.log("✅ The Database is Connected");
        }
    } catch (error) {
        console.error("❌ Database connection error:", error.message);
    }
}

module.exports = ConnectionDB;