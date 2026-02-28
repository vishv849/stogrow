const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Middleware — allow requests from the deployed frontend or localhost in dev
const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    'http://localhost:5173',
    'http://localhost:3000',
];
app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (curl, Postman, same-origin) or from allowed list
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS: origin ${origin} not allowed`));
        }
    },
    credentials: true,
}));
app.use(express.json());

// Routes
app.get('/', (req, res) => {
    res.send('Stogrow API is running...');
});

// Import and use routes
app.use('/api/funds', require('./routes/funds'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/investments', require('./routes/investments'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/stocks', require('./routes/stocks'));
app.use('/api/orders', require('./routes/orders'));


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
