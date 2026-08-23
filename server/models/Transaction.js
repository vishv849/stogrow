const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    fund: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Fund'
    },
    type: {
        type: String,
        enum: ['buy', 'sell', 'deposit', 'withdrawal'],
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    units: {
        type: Number
    },
    nav: {
        type: Number
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'cancelled'],
        default: 'pending'
    },
    paymentId: {
        type: String
    },
    paymentMethod: {
        type: String,
        enum: ['razorpay', 'wallet', 'bank_transfer', 'paypal'],
        default: 'razorpay'
    },
    description: {
        type: String
    }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', TransactionSchema);
