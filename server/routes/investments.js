const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Fund = require('../models/Fund');
const Investment = require('../models/Investment');
const Transaction = require('../models/Transaction');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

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

// @desc    Buy fund units
// @route   POST /api/investments/buy
// @access  Private
router.post('/buy', authMiddleware, async (req, res) => {
    try {
        const { fundId, amount } = req.body;
        const userId = req.userId;

        // Validate amount
        if (amount < 100) {
            return res.status(400).json({ message: 'Minimum investment amount is ₹100' });
        }

        // Get fund details
        const fund = await Fund.findById(fundId);
        if (!fund) {
            return res.status(404).json({ message: 'Fund not found' });
        }

        // Get user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check wallet balance
        if (user.wallet.balance < amount) {
            return res.status(400).json({
                message: 'Insufficient wallet balance',
                required: amount,
                available: user.wallet.balance
            });
        }

        // Calculate units
        const units = (amount / fund.nav).toFixed(4);

        // Check if user already has investment in this fund
        let investment = await Investment.findOne({ user: userId, fund: fundId, status: 'active' });

        if (investment) {
            // Update existing investment
            const totalAmount = investment.investedAmount + amount;
            const totalUnits = parseFloat(investment.units) + parseFloat(units);
            const avgNAV = totalAmount / totalUnits;

            investment.units = totalUnits;
            investment.investedAmount = totalAmount;
            investment.purchaseNAV = avgNAV;
            investment.updateCurrentValue(fund.nav);
            await investment.save();
        } else {
            // Create new investment
            investment = new Investment({
                user: userId,
                fund: fundId,
                units: parseFloat(units),
                investedAmount: amount,
                purchaseNAV: fund.nav,
                currentNAV: fund.nav,
                currentValue: amount
            });
            await investment.save();
        }

        // Deduct from wallet
        user.wallet.balance -= amount;
        user.totalInvested += amount;
        user.currentValue += amount;
        await user.save();

        // Create transaction record
        const transaction = new Transaction({
            user: userId,
            fund: fundId,
            type: 'buy',
            amount: amount,
            units: parseFloat(units),
            nav: fund.nav,
            status: 'completed',
            paymentMethod: 'wallet',
            description: `Purchased ${units} units of ${fund.name}`
        });
        await transaction.save();

        res.status(201).json({
            message: 'Investment successful',
            investment,
            transaction,
            wallet: user.wallet
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @desc    Sell fund units
// @route   POST /api/investments/sell
// @access  Private
router.post('/sell', authMiddleware, async (req, res) => {
    try {
        const { investmentId, units } = req.body;
        const userId = req.userId;

        // Get investment
        const investment = await Investment.findOne({ _id: investmentId, user: userId });
        if (!investment) {
            return res.status(404).json({ message: 'Investment not found' });
        }

        // Validate units
        if (units > investment.units) {
            return res.status(400).json({ message: 'Insufficient units to sell' });
        }

        // Get current fund NAV
        const fund = await Fund.findById(investment.fund);
        const sellAmount = units * fund.nav;

        // Update investment
        investment.units -= units;
        if (investment.units === 0) {
            investment.status = 'sold';
        } else {
            investment.status = 'partial';
        }
        investment.updateCurrentValue(fund.nav);
        await investment.save();

        // Update user wallet and portfolio
        const user = await User.findById(userId);
        user.wallet.balance += sellAmount;
        user.currentValue -= sellAmount;
        await user.save();

        // Create transaction record
        const transaction = new Transaction({
            user: userId,
            fund: investment.fund,
            type: 'sell',
            amount: sellAmount,
            units: units,
            nav: fund.nav,
            status: 'completed',
            paymentMethod: 'wallet',
            description: `Sold ${units} units of ${fund.name}`
        });
        await transaction.save();

        res.json({
            message: 'Units sold successfully',
            investment,
            transaction,
            wallet: user.wallet
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @desc    Get user's portfolio
// @route   GET /api/investments/portfolio
// @access  Private
router.get('/portfolio', authMiddleware, async (req, res) => {
    try {
        const investments = await Investment.find({
            user: req.userId,
            status: { $in: ['active', 'partial'] }
        }).populate('fund');

        // Update current values
        for (let investment of investments) {
            const fund = await Fund.findById(investment.fund._id);
            investment.updateCurrentValue(fund.nav);
            await investment.save();
        }

        res.json(investments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @desc    Get user's transaction history
// @route   GET /api/investments/transactions
// @access  Private
router.get('/transactions', authMiddleware, async (req, res) => {
    try {
        const transactions = await Transaction.find({ user: req.userId })
            .populate('fund')
            .sort({ createdAt: -1 })
            .limit(50);

        res.json(transactions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @desc    Add money to wallet
// @route   POST /api/investments/wallet/deposit
// @access  Private
router.post('/wallet/deposit', authMiddleware, async (req, res) => {
    try {
        const { amount } = req.body;
        const userId = req.userId;

        if (amount < 100) {
            return res.status(400).json({ message: 'Minimum deposit amount is ₹100' });
        }

        // In production, integrate with Razorpay here
        // For now, we'll directly add to wallet

        const user = await User.findById(userId);
        user.wallet.balance += amount;
        await user.save();

        // Create transaction record
        const transaction = new Transaction({
            user: userId,
            type: 'deposit',
            amount: amount,
            status: 'completed',
            paymentMethod: 'razorpay',
            description: `Wallet deposit of ₹${amount}`
        });
        await transaction.save();

        res.json({
            message: 'Deposit successful',
            wallet: user.wallet,
            transaction
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
