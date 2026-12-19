const mongoose = require("mongoose");

async function ConnectionDB() {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is not configured");

    const connection = await mongoose.connect(uri);
    console.log("✅ The database is connected");
    return connection;
}

module.exports = ConnectionDB;
