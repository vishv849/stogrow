// Vercel Serverless entry point for the Express backend
// This file wraps the Express app for Vercel serverless functions

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('../server/config/db');

dotenv.config();

const app = express();

// Connect to MongoDB
connectDB();

// CORS — allow all origins on Vercel (same domain serves frontend)
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

// Mount all routes
app.use('/api/funds', require('../server/routes/funds'));
app.use('/api/auth', require('../server/routes/auth'));
app.use('/api/investments', require('../server/routes/investments'));
app.use('/api/payments', require('../server/routes/payments'));
app.use('/api/stocks', require('../server/routes/stocks'));
app.use('/api/orders', require('../server/routes/orders'));

app.get('/api', (req, res) => {
    res.json({ message: 'Stogrow API is running...' });
});

module.exports = app;
