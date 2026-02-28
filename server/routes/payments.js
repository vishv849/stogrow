const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_ID',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'YOUR_KEY_SECRET'
});

// Middleware to verify JWT token
const authMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
};

// @desc    Create Razorpay order for wallet deposit
// @route   POST /api/payments/create-order
// @access  Private
router.post('/create-order', authMiddleware, async (req, res) => {
    try {
        const { amount } = req.body;
        const userId = req.userId;

        // Validate amount
        if (amount < 100) {
            return res.status(400).json({ message: 'Minimum deposit amount is ₹100' });
        }

        // Get user details
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Create Razorpay order
        const options = {
            amount: amount * 100, // Razorpay expects amount in paise
            currency: 'INR',
            receipt: `receipt_${Date.now()}`,
            notes: {
                userId: userId.toString(),
                purpose: 'wallet_deposit'
            }
        };

        const order = await razorpay.orders.create(options);

        res.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_ID'
        });
    } catch (error) {
        console.error('Razorpay order creation error:', error);
        res.status(500).json({ message: 'Failed to create payment order', error: error.message });
    }
});

// @desc    Verify Razorpay payment and add money to wallet
// @route   POST /api/payments/verify-payment
// @access  Private
router.post('/verify-payment', authMiddleware, async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amount } = req.body;
        const userId = req.userId;

        // Verify signature
        const sign = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'YOUR_KEY_SECRET')
            .update(sign.toString())
            .digest('hex');

        if (razorpay_signature !== expectedSign) {
            return res.status(400).json({ message: 'Invalid payment signature' });
        }

        // Payment is verified, add money to wallet
        const user = await User.findById(userId);
        user.wallet.balance += amount;
        await user.save();

        // Create transaction record
        const transaction = new Transaction({
            user: userId,
            type: 'deposit',
            amount: amount,
            status: 'completed',
            paymentId: razorpay_payment_id,
            paymentMethod: 'razorpay',
            description: `Wallet deposit of ₹${amount}`
        });
        await transaction.save();

        res.json({
            message: 'Payment verified and wallet updated successfully',
            wallet: user.wallet,
            transaction
        });
    } catch (error) {
        console.error('Payment verification error:', error);
        res.status(500).json({ message: 'Payment verification failed', error: error.message });
    }
});

// @desc    Get Razorpay key for frontend
// @route   GET /api/payments/key
// @access  Public
router.get('/key', (req, res) => {
    res.json({
        key: process.env.RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_ID'
    });
});

module.exports = router;
