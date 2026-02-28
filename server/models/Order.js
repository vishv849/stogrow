const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    stock: { type: mongoose.Schema.Types.ObjectId, ref: 'Stock', required: true },
    transactionType: { type: String, enum: ['buy', 'sell'], required: true },
    orderType: {
        type: String,
        enum: ['market', 'limit', 'sl', 'sl-m'],
        required: true
    },
    productType: {
        type: String,
        enum: ['CNC', 'MIS', 'NRML'],  // delivery / intraday / F&O normal
        default: 'CNC'
    },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number },        // required for limit/sl orders
    triggerPrice: { type: Number }, // required for sl/sl-m orders
    executedPrice: { type: Number },
    status: {
        type: String,
        enum: ['pending', 'executed', 'cancelled', 'rejected'],
        default: 'pending'
    },
    executedAt: { type: Date },
    totalAmount: { type: Number },  // quantity * executedPrice
    brokerage: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);
