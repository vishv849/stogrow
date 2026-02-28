const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Stock = require('../models/Stock');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Middleware to protect routes
const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');
            next();
        } catch (error) {
            res.status(401).json({ message: 'Not authorized' });
        }
    } else {
        res.status(401).json({ message: 'No token' });
    }
};

// @desc    Place a buy/sell order
// @route   POST /api/orders/place
// @access  Private
router.post('/place', protect, async (req, res) => {
    try {
        const { stockSymbol, transactionType, orderType, productType, quantity, price, triggerPrice } = req.body;

        const stock = await Stock.findOne({ symbol: stockSymbol.toUpperCase() });
        if (!stock) return res.status(404).json({ message: 'Stock not found' });

        // Simulate live execution price (slight slippage for market orders)
        let executedPrice = stock.currentPrice;
        if (orderType === 'limit') {
            executedPrice = price;
            // For limit buys: only execute if limit price >= market; sells: limit <= market (simplified)
        }

        const brokerage = parseFloat((executedPrice * quantity * 0.0003).toFixed(2)); // 0.03% brokerage
        const totalAmount = parseFloat((executedPrice * quantity + brokerage).toFixed(2));

        // For buy orders, deduct from wallet
        if (transactionType === 'buy') {
            const user = await User.findById(req.user._id);
            if (!user.wallet || user.wallet.balance < totalAmount) {
                return res.status(400).json({ message: 'Insufficient wallet balance' });
            }
            user.wallet.balance = parseFloat((user.wallet.balance - totalAmount).toFixed(2));
            await user.save();

            // Update localStorage user via returning updated user in response
            req.updatedBalance = user.wallet.balance;
        }

        // For sell orders, simply credit wallet
        if (transactionType === 'sell') {
            const creditAmount = parseFloat((executedPrice * quantity - brokerage).toFixed(2));
            const user = await User.findById(req.user._id);
            user.wallet.balance = parseFloat((user.wallet.balance + creditAmount).toFixed(2));
            await user.save();
            req.updatedBalance = user.wallet.balance;
        }

        const order = new Order({
            user: req.user._id,
            stock: stock._id,
            transactionType,
            orderType,
            productType: productType || 'CNC',
            quantity: parseInt(quantity),
            price: price || null,
            triggerPrice: triggerPrice || null,
            executedPrice,
            status: orderType === 'market' ? 'executed' : 'pending',
            executedAt: orderType === 'market' ? new Date() : null,
            totalAmount,
            brokerage,
        });

        await order.save();
        await order.populate('stock', 'symbol name currentPrice type');

        res.status(201).json({
            message: `Order ${order.status === 'executed' ? 'executed' : 'placed'} successfully`,
            order,
            walletBalance: req.updatedBalance,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Order failed', error: error.message });
    }
});

// @desc    Get order history for logged in user
// @route   GET /api/orders/history
// @access  Private
router.get('/history', protect, async (req, res) => {
    try {
        const { status } = req.query;
        let query = { user: req.user._id };
        if (status) query.status = status;

        const orders = await Order.find(query)
            .populate('stock', 'symbol name currentPrice type exchange')
            .sort({ createdAt: -1 })
            .limit(100);

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// @desc    Cancel a pending order
// @route   PUT /api/orders/:id/cancel
// @access  Private
router.put('/:id/cancel', protect, async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
        if (!order) return res.status(404).json({ message: 'Order not found' });
        if (order.status !== 'pending') return res.status(400).json({ message: 'Only pending orders can be cancelled' });

        order.status = 'cancelled';
        await order.save();

        // Refund if it was a buy order
        if (order.transactionType === 'buy') {
            const user = await User.findById(req.user._id);
            user.wallet.balance = parseFloat((user.wallet.balance + order.totalAmount).toFixed(2));
            await user.save();
        }

        res.json({ message: 'Order cancelled successfully', order });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// @desc    Get stock holdings (aggregated buy - sell orders)
// @route   GET /api/orders/holdings
// @access  Private
router.get('/holdings', protect, async (req, res) => {
    try {
        // Aggregate executed buy/sell orders by stock
        const buys = await Order.aggregate([
            { $match: { user: req.user._id, transactionType: 'buy', status: 'executed' } },
            { $group: { _id: '$stock', totalQty: { $sum: '$quantity' }, totalAmount: { $sum: '$totalAmount' } } }
        ]);

        const sells = await Order.aggregate([
            { $match: { user: req.user._id, transactionType: 'sell', status: 'executed' } },
            { $group: { _id: '$stock', totalQty: { $sum: '$quantity' }, totalAmount: { $sum: '$totalAmount' } } }
        ]);

        const sellMap = {};
        sells.forEach(s => { sellMap[s._id.toString()] = s; });

        const holdings = [];
        for (const buy of buys) {
            const sell = sellMap[buy._id.toString()];
            const netQty = buy.totalQty - (sell?.totalQty || 0);
            if (netQty <= 0) continue;

            const stock = await Stock.findById(buy._id).select('symbol name currentPrice previousClose type exchange sector');
            if (!stock) continue;

            const avgBuyPrice = parseFloat((buy.totalAmount / buy.totalQty).toFixed(2));
            const livePrice = stock.currentPrice;
            const pnl = parseFloat(((livePrice - avgBuyPrice) * netQty).toFixed(2));
            const pnlPercent = parseFloat((((livePrice - avgBuyPrice) / avgBuyPrice) * 100).toFixed(2));

            holdings.push({
                stock,
                quantity: netQty,
                avgBuyPrice,
                currentPrice: livePrice,
                pnl,
                pnlPercent,
                currentValue: parseFloat((livePrice * netQty).toFixed(2)),
                investedValue: parseFloat((avgBuyPrice * netQty).toFixed(2)),
            });
        }

        res.json(holdings);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

module.exports = router;
