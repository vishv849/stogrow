const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const FREE_CREDITS = 10000;

// ─── Helper: format user object for response ──────────────────────────────────
const formatUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    wallet: user.wallet,
    totalInvested: user.totalInvested || 0,
    currentValue: user.currentValue || 0,
    freeCreditsClaimedAt: user.freeCreditsClaimedAt || null,
});

// ─── Helper: auto-grant ₹10,000 free credits (idempotent) ────────────────────
const autoGrantFreeCredits = async (user) => {
    if (user.freeCreditsClaimedAt) return; // already granted — skip

    user.wallet.balance = parseFloat((user.wallet.balance + FREE_CREDITS).toFixed(2));
    user.freeCreditsClaimedAt = new Date();
    await user.save();

    // Record the transaction (fire-and-forget, don't block login/register)
    try {
        await Transaction.create({
            user: user._id,
            type: 'deposit',
            amount: FREE_CREDITS,
            status: 'completed',
            paymentMethod: 'wallet',
            description: `🎉 ₹${FREE_CREDITS.toLocaleString()} free starter credits — Welcome to Stogrow!`,
        });
    } catch (e) {
        console.error('Free credits transaction log error:', e.message);
    }
};

// ─── POST /api/auth/register ──────────────────────────────────────────────────
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email and password are required' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
        if (existingUser) {
            return res.status(400).json({ message: 'An account with this email already exists' });
        }

        // Create user — wallet starts at 0, auto-credit will add ₹10,000
        const user = new User({ name, email, password, phone });
        await user.save();

        // Auto-grant ₹10,000 free credits immediately on signup
        await autoGrantFreeCredits(user);

        const token = jwt.sign(
            { userId: user._id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        console.log(`✅ New user registered: ${email} | Wallet: ₹${user.wallet.balance}`);

        res.status(201).json({
            message: 'Account created successfully! ₹10,000 free credits added to your wallet.',
            token,
            user: formatUser(user),
            freeCreditsGranted: true,
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Registration failed. Please try again.', error: error.message });
    }
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Auto-grant ₹10,000 if this user never received it (existing accounts)
        const wasNewGrant = !user.freeCreditsClaimedAt;
        await autoGrantFreeCredits(user);

        const token = jwt.sign(
            { userId: user._id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        console.log(`✅ Login: ${email} | Wallet: ₹${user.wallet.balance}`);

        res.json({
            message: wasNewGrant
                ? 'Login successful! ₹10,000 free credits have been added to your wallet.'
                : 'Login successful',
            token,
            user: formatUser(user),
            freeCreditsGranted: wasNewGrant,
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Login failed. Please try again.', error: error.message });
    }
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get('/me', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'No token provided' });

        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.userId).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json(user);
    } catch (error) {
        console.error('Auth/me error:', error);
        res.status(401).json({ message: 'Invalid token' });
    }
});

module.exports = router;
