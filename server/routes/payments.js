const express = require('express');
const router = express.Router();
const axios = require('axios');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// ─── Middleware ────────────────────────────────────────────────────────────────
const authMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'No token provided' });
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
};

// ─── PayPal Helper: Get Access Token ──────────────────────────────────────────
const getPayPalAccessToken = async () => {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
    const mode = process.env.PAYPAL_MODE || 'sandbox';
    const baseURL = mode === 'live'
        ? 'https://api-m.paypal.com'
        : 'https://api-m.sandbox.paypal.com';

    if (!clientId || !clientSecret) {
        throw new Error('PayPal credentials not configured. Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in .env');
    }

    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const res = await axios.post(
        `${baseURL}/v1/oauth2/token`,
        'grant_type=client_credentials',
        {
            headers: {
                Authorization: `Basic ${auth}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
        }
    );
    return { accessToken: res.data.access_token, baseURL };
};

// ─── POST /api/payments/claim-free-credits ────────────────────────────────────
// One-time ₹10,000 free starter credits for every new user
router.post('/claim-free-credits', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Only allow claiming once
        if (user.freeCreditsClaimedAt) {
            return res.status(400).json({
                message: 'Free credits already claimed',
                claimedAt: user.freeCreditsClaimedAt,
                alreadyClaimed: true,
            });
        }

        const FREE_AMOUNT = 10000;

        user.wallet.balance = parseFloat((user.wallet.balance + FREE_AMOUNT).toFixed(2));
        user.freeCreditsClaimedAt = new Date();
        await user.save();

        const transaction = new Transaction({
            user: req.userId,
            type: 'deposit',
            amount: FREE_AMOUNT,
            status: 'completed',
            paymentMethod: 'wallet',
            description: '🎉 Free starter credits — Welcome to Stogrow!',
        });
        await transaction.save();

        res.json({
            message: '₹10,000 free credits added to your wallet!',
            wallet: user.wallet,
            transaction,
        });
    } catch (error) {
        console.error('Claim free credits error:', error.message);
        res.status(500).json({ message: 'Failed to claim free credits', error: error.message });
    }
});

// ─── GET /api/payments/credits-status ─────────────────────────────────────────
// Check if user has already claimed free credits
router.get('/credits-status', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('freeCreditsClaimedAt wallet');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({
            claimed: !!user.freeCreditsClaimedAt,
            claimedAt: user.freeCreditsClaimedAt,
            walletBalance: user.wallet.balance,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error checking credits status' });
    }
});


// Returns the PayPal Client ID to the frontend so it can load the JS SDK
router.get('/paypal/client-id', (req, res) => {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    if (!clientId) {
        return res.status(503).json({
            message: 'PayPal not configured',
            configured: false,
        });
    }
    res.json({
        clientId,
        mode: process.env.PAYPAL_MODE || 'sandbox',
        configured: true,
    });
});

// ─── POST /api/payments/paypal/create-order ───────────────────────────────────
// Creates a PayPal order on PayPal servers and returns the orderId to the frontend.
// The frontend uses this orderId to launch the PayPal checkout popup.
router.post('/paypal/create-order', authMiddleware, async (req, res) => {
    try {
        const { amount } = req.body;

        if (!amount || amount < 100) {
            return res.status(400).json({ message: 'Minimum deposit amount is ₹100' });
        }

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const { accessToken, baseURL } = await getPayPalAccessToken();

        // Convert INR to USD (1 USD ≈ 83 INR approximation for sandbox)
        const usdAmount = (amount / 83.0).toFixed(2);

        const orderRes = await axios.post(
            `${baseURL}/v2/checkout/orders`,
            {
                intent: 'CAPTURE',
                purchase_units: [
                    {
                        reference_id: `stogrow_${req.userId}_${Date.now()}`,
                        description: `Stogrow Wallet Deposit ₹${amount}`,
                        amount: {
                            currency_code: 'USD',
                            value: usdAmount,
                        },
                    },
                ],
                application_context: {
                    brand_name: 'Stogrow',
                    landing_page: 'NO_PREFERENCE',
                    user_action: 'PAY_NOW',
                    return_url: 'http://localhost:5174/portfolio',
                    cancel_url: 'http://localhost:5174/portfolio',
                },
            },
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        res.json({
            orderId: orderRes.data.id,
            amount,
            usdAmount,
            status: orderRes.data.status,
        });
    } catch (error) {
        console.error('PayPal create-order error:', error.response?.data || error.message);
        res.status(500).json({
            message: 'Failed to create PayPal order',
            error: error.response?.data?.message || error.message,
        });
    }
});

// ─── POST /api/payments/paypal/capture-order ──────────────────────────────────
// Called AFTER the user approves the payment in the PayPal popup.
// Captures the payment and credits the wallet.
router.post('/paypal/capture-order', authMiddleware, async (req, res) => {
    try {
        const { orderId, inrAmount } = req.body;

        if (!orderId || !inrAmount) {
            return res.status(400).json({ message: 'orderId and inrAmount are required' });
        }

        const { accessToken, baseURL } = await getPayPalAccessToken();

        // Capture the approved payment on PayPal
        const captureRes = await axios.post(
            `${baseURL}/v2/checkout/orders/${orderId}/capture`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        if (captureRes.data.status !== 'COMPLETED') {
            return res.status(400).json({
                message: `Payment not completed. Status: ${captureRes.data.status}`,
            });
        }

        const captureId = captureRes.data.purchase_units[0]?.payments?.captures[0]?.id;
        const capturedUSD = captureRes.data.purchase_units[0]?.payments?.captures[0]?.amount?.value;

        // Credit INR amount to wallet
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const depositAmount = parseFloat(inrAmount);
        user.wallet.balance = parseFloat((user.wallet.balance + depositAmount).toFixed(2));
        await user.save();

        // Record transaction
        const transaction = new Transaction({
            user: req.userId,
            type: 'deposit',
            amount: depositAmount,
            status: 'completed',
            paymentId: captureId,
            paymentMethod: 'paypal',
            description: `Wallet deposit of ₹${depositAmount} via PayPal (${capturedUSD} USD)`,
        });
        await transaction.save();

        res.json({
            message: 'Payment successful! Wallet updated.',
            wallet: user.wallet,
            transaction,
            captureId,
        });
    } catch (error) {
        console.error('PayPal capture-order error:', error.response?.data || error.message);
        res.status(500).json({
            message: 'Failed to capture PayPal payment',
            error: error.response?.data?.message || error.message,
        });
    }
});

// ─── POST /api/payments/paypal/cancel-order ───────────────────────────────────
// Called if the user cancels in the PayPal popup (cleanup only, no money moved)
router.post('/paypal/cancel-order', authMiddleware, (req, res) => {
    res.json({ message: 'Order cancelled' });
});

module.exports = router;
