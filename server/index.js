const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
    res.send('Stogrow API is running...');
});

// Import and use routes
app.use('/api/funds', require('./routes/funds'));

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
