const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/stogrow');
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        // Don't call process.exit — keep the server alive so in-memory fallbacks work
        console.error(`MongoDB connection failed: ${error.message}`);
    }
};

module.exports = connectDB;
