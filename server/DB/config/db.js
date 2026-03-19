const mongoose = require('mongoose');
const { DB_NAME } = require('../../constants/db');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI || `mongodb://127.0.0.1:27017/${DB_NAME}`);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        // Don't call process.exit — keep the server alive so in-memory fallbacks work
        console.error(`MongoDB connection failed: ${error.message}`);
    }
};

module.exports = connectDB;

