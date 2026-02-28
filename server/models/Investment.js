const mongoose = require('mongoose');

const InvestmentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    fund: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Fund',
        required: true
    },
    units: {
        type: Number,
        required: true
    },
    investedAmount: {
        type: Number,
        required: true
    },
    purchaseNAV: {
        type: Number,
        required: true
    },
    currentNAV: {
        type: Number,
        required: true
    },
    currentValue: {
        type: Number,
        required: true
    },
    returns: {
        type: Number,
        default: 0
    },
    returnsPercentage: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['active', 'sold', 'partial'],
        default: 'active'
    }
}, { timestamps: true });

// Calculate current value and returns
InvestmentSchema.methods.updateCurrentValue = function (currentNAV) {
    this.currentNAV = currentNAV;
    this.currentValue = this.units * currentNAV;
    this.returns = this.currentValue - this.investedAmount;
    this.returnsPercentage = ((this.returns / this.investedAmount) * 100).toFixed(2);
};

module.exports = mongoose.model('Investment', InvestmentSchema);
