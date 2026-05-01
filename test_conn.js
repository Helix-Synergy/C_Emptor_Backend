const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

async function testConnection() {
    console.log('Testing connection to:', process.env.MONGODB_URI);
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000
        });
        console.log('Successfully connected to MongoDB!');
        await mongoose.connection.close();
    } catch (err) {
        console.error('Connection failed:', err.message);
        if (err.message.includes('ECONNREFUSED')) {
            console.log('Hint: The MongoDB service might not be running.');
        } else if (err.message.includes('MongooseServerSelectionError')) {
             console.log('Hint: Check if the IP/Host is correct (try 127.0.0.1 instead of localhost).');
        }
    }
}

testConnection();
