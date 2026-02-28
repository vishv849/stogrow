const mongoose = require('mongoose');

const StockSchema = new mongoose.Schema({
    symbol: { type: String, required: true, unique: true, uppercase: true },
    name: { type: String, required: true },
    type: {
        type: String,
        enum: ['stock', 'etf', 'bond', 'futures', 'options'],
        required: true
    },
    exchange: { type: String, enum: ['NSE', 'BSE', 'MCX'], default: 'NSE' },
    sector: { type: String },
    currentPrice: { type: Number, required: true },
    previousClose: { type: Number, required: true },
    openPrice: { type: Number },
    highPrice: { type: Number },
    lowPrice: { type: Number },
    volume: { type: Number, default: 0 },
    marketCap: { type: Number },  // in crores
    peRatio: { type: Number },
    week52High: { type: Number },
    week52Low: { type: Number },
    // For bonds
    couponRate: { type: Number },  // annual interest %
    maturityDate: { type: Date },
    faceValue: { type: Number },
    // For F&O
    lotSize: { type: Number },
    expiryDate: { type: Date },
    strikePrice: { type: Number },
    optionType: { type: String, enum: ['CE', 'PE'] },   // call/put
    underlyingSymbol: { type: String },   // e.g. NIFTY for NIFTY options
    openInterest: { type: Number },
    impliedVolatility: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Stock', StockSchema);
