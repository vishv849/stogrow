const express = require('express');
const router = express.Router();
const Stock = require('../models/Stock');

// Simulate live price fluctuation (+/- 0.5%)
function simulatePrice(basePrice) {
    const change = (Math.random() - 0.48) * 0.01 * basePrice;
    return parseFloat((basePrice + change).toFixed(2));
}

// ─── In-memory seed data (fallback when MongoDB is unavailable) ───
const SEED_STOCKS = [
    { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', type: 'stock', exchange: 'NSE', sector: 'Energy', currentPrice: 2945.50, previousClose: 2920.00, openPrice: 2925.00, highPrice: 2960.00, lowPrice: 2910.00, volume: 8542100, marketCap: 1994000, peRatio: 28.4, week52High: 3217.90, week52Low: 2220.30 },
    { symbol: 'TCS', name: 'Tata Consultancy Services', type: 'stock', exchange: 'NSE', sector: 'Technology', currentPrice: 3812.00, previousClose: 3780.00, openPrice: 3790.00, highPrice: 3845.00, lowPrice: 3775.00, volume: 3241500, marketCap: 1390000, peRatio: 31.2, week52High: 4255.75, week52Low: 3311.00 },
    { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', type: 'stock', exchange: 'NSE', sector: 'Banking', currentPrice: 1682.35, previousClose: 1665.00, openPrice: 1668.00, highPrice: 1695.00, lowPrice: 1660.00, volume: 9856200, marketCap: 1270000, peRatio: 20.1, week52High: 1880.00, week52Low: 1363.55 },
    { symbol: 'INFY', name: 'Infosys Ltd', type: 'stock', exchange: 'NSE', sector: 'Technology', currentPrice: 1825.60, previousClose: 1808.00, openPrice: 1812.00, highPrice: 1840.00, lowPrice: 1800.00, volume: 5123400, marketCap: 760000, peRatio: 26.8, week52High: 2006.45, week52Low: 1358.35 },
    { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', type: 'stock', exchange: 'NSE', sector: 'Banking', currentPrice: 1248.75, previousClose: 1235.00, openPrice: 1238.00, highPrice: 1258.00, lowPrice: 1230.00, volume: 12547800, marketCap: 878000, peRatio: 18.5, week52High: 1351.00, week52Low: 970.65 },
    { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', type: 'stock', exchange: 'NSE', sector: 'FMCG', currentPrice: 2378.90, previousClose: 2360.00, openPrice: 2362.00, highPrice: 2390.00, lowPrice: 2350.00, volume: 2145600, marketCap: 558000, peRatio: 58.2, week52High: 2860.00, week52Low: 2172.40 },
    { symbol: 'ITC', name: 'ITC Ltd', type: 'stock', exchange: 'NSE', sector: 'FMCG', currentPrice: 428.50, previousClose: 422.00, openPrice: 423.00, highPrice: 432.00, lowPrice: 420.00, volume: 18956300, marketCap: 534000, peRatio: 27.5, week52High: 528.50, week52Low: 399.35 },
    { symbol: 'SBIN', name: 'State Bank of India', type: 'stock', exchange: 'NSE', sector: 'Banking', currentPrice: 812.45, previousClose: 800.00, openPrice: 803.00, highPrice: 820.00, lowPrice: 798.00, volume: 22145800, marketCap: 725000, peRatio: 12.4, week52High: 912.10, week52Low: 600.65 },
    { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', type: 'stock', exchange: 'NSE', sector: 'Telecom', currentPrice: 1645.30, previousClose: 1628.00, openPrice: 1632.00, highPrice: 1658.00, lowPrice: 1620.00, volume: 4523100, marketCap: 978000, peRatio: 85.3, week52High: 1779.00, week52Low: 1095.00 },
    { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', type: 'stock', exchange: 'NSE', sector: 'Banking', currentPrice: 1892.60, previousClose: 1875.00, openPrice: 1878.00, highPrice: 1905.00, lowPrice: 1870.00, volume: 3258900, marketCap: 376000, peRatio: 23.6, week52High: 2160.00, week52Low: 1543.85 },
    { symbol: 'LT', name: 'Larsen & Toubro Ltd', type: 'stock', exchange: 'NSE', sector: 'Infrastructure', currentPrice: 3548.75, previousClose: 3520.00, openPrice: 3525.00, highPrice: 3565.00, lowPrice: 3510.00, volume: 1985400, marketCap: 487000, peRatio: 34.2, week52High: 3963.00, week52Low: 2720.55 },
    { symbol: 'AXISBANK', name: 'Axis Bank Ltd', type: 'stock', exchange: 'NSE', sector: 'Banking', currentPrice: 1085.20, previousClose: 1072.00, openPrice: 1075.00, highPrice: 1095.00, lowPrice: 1068.00, volume: 8745200, marketCap: 335000, peRatio: 15.8, week52High: 1339.65, week52Low: 995.00 },
    { symbol: 'WIPRO', name: 'Wipro Ltd', type: 'stock', exchange: 'NSE', sector: 'Technology', currentPrice: 528.40, previousClose: 522.00, openPrice: 523.00, highPrice: 532.00, lowPrice: 520.00, volume: 7456800, marketCap: 275000, peRatio: 22.1, week52High: 612.00, week52Low: 420.00 },
    { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', type: 'stock', exchange: 'NSE', sector: 'Auto', currentPrice: 945.30, previousClose: 935.00, openPrice: 938.00, highPrice: 958.00, lowPrice: 930.00, volume: 14236500, marketCap: 349000, peRatio: 11.2, week52High: 1179.00, week52Low: 637.60 },
    { symbol: 'MARUTI', name: 'Maruti Suzuki India', type: 'stock', exchange: 'NSE', sector: 'Auto', currentPrice: 12485.00, previousClose: 12350.00, openPrice: 12380.00, highPrice: 12540.00, lowPrice: 12320.00, volume: 456800, marketCap: 372000, peRatio: 29.8, week52High: 13680.00, week52Low: 9892.00 },
    { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical', type: 'stock', exchange: 'NSE', sector: 'Pharma', currentPrice: 1758.90, previousClose: 1740.00, openPrice: 1745.00, highPrice: 1770.00, lowPrice: 1735.00, volume: 2145600, marketCap: 420000, peRatio: 38.5, week52High: 1960.00, week52Low: 1158.00 },
    { symbol: 'ADANIPORTS', name: 'Adani Ports & SEZ', type: 'stock', exchange: 'NSE', sector: 'Infrastructure', currentPrice: 1362.45, previousClose: 1345.00, openPrice: 1348.00, highPrice: 1375.00, lowPrice: 1340.00, volume: 3654200, marketCap: 295000, peRatio: 32.1, week52High: 1621.40, week52Low: 968.90 },
    { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', type: 'stock', exchange: 'NSE', sector: 'NBFC', currentPrice: 7285.60, previousClose: 7210.00, openPrice: 7225.00, highPrice: 7310.00, lowPrice: 7190.00, volume: 1254800, marketCap: 440000, peRatio: 34.8, week52High: 8192.00, week52Low: 6198.00 },
    { symbol: 'ASIANPAINT', name: 'Asian Paints Ltd', type: 'stock', exchange: 'NSE', sector: 'Paints', currentPrice: 2645.80, previousClose: 2620.00, openPrice: 2625.00, highPrice: 2660.00, lowPrice: 2610.00, volume: 1876500, marketCap: 253000, peRatio: 52.4, week52High: 3394.95, week52Low: 2223.00 },
    { symbol: 'NTPC', name: 'NTPC Ltd', type: 'stock', exchange: 'NSE', sector: 'Utilities', currentPrice: 368.25, previousClose: 362.00, openPrice: 363.00, highPrice: 372.00, lowPrice: 360.00, volume: 25412300, marketCap: 357000, peRatio: 18.4, week52High: 448.45, week52Low: 229.90 },
    { symbol: 'NESTLEIND', name: 'Nestle India Ltd', type: 'stock', exchange: 'NSE', sector: 'FMCG', currentPrice: 2298.50, previousClose: 2275.00, openPrice: 2280.00, highPrice: 2312.00, lowPrice: 2268.00, volume: 854200, marketCap: 221000, peRatio: 72.8, week52High: 2778.00, week52Low: 2112.00 },
    { symbol: 'JIOFIN', name: 'Jio Financial Services', type: 'stock', exchange: 'NSE', sector: 'Financials', currentPrice: 298.45, previousClose: 295.00, openPrice: 296.00, highPrice: 302.00, lowPrice: 293.00, volume: 8954100, marketCap: 189000, peRatio: 0, week52High: 394.70, week52Low: 218.30 },
    { symbol: 'ADANIPOWER', name: 'Adani Power Ltd', type: 'stock', exchange: 'NSE', sector: 'Utilities', currentPrice: 582.30, previousClose: 575.00, openPrice: 577.00, highPrice: 590.00, lowPrice: 572.00, volume: 9874300, marketCap: 224000, peRatio: 8.5, week52High: 871.90, week52Low: 418.30 },
    // ETFs
    { symbol: 'NIFTYBEES', name: 'Nippon Nifty BeES ETF', type: 'etf', exchange: 'NSE', sector: 'Index', currentPrice: 248.50, previousClose: 246.00, openPrice: 246.50, highPrice: 249.80, lowPrice: 245.20, volume: 6254800, marketCap: 29800, peRatio: 22.1, week52High: 259.74, week52Low: 195.48 },
    { symbol: 'GOLDBEES', name: 'Nippon Gold BeES ETF', type: 'etf', exchange: 'NSE', sector: 'Commodities', currentPrice: 62.85, previousClose: 62.10, openPrice: 62.20, highPrice: 63.20, lowPrice: 61.90, volume: 4521300, marketCap: 8200, week52High: 68.50, week52Low: 52.30 },
    { symbol: 'BANKBEES', name: 'Nippon Bank BeES ETF', type: 'etf', exchange: 'NSE', sector: 'Banking', currentPrice: 498.20, previousClose: 493.00, openPrice: 494.00, highPrice: 500.50, lowPrice: 492.00, volume: 2145600, marketCap: 12400, peRatio: 14.5, week52High: 545.60, week52Low: 389.00 },
    { symbol: 'ITBEES', name: 'Nippon IT BeES ETF', type: 'etf', exchange: 'NSE', sector: 'Technology', currentPrice: 42.85, previousClose: 42.20, openPrice: 42.30, highPrice: 43.10, lowPrice: 42.00, volume: 3658200, marketCap: 4500, peRatio: 28.6, week52High: 47.20, week52Low: 34.50 },
    { symbol: 'SILVERBEES', name: 'Mirae Silver ETF', type: 'etf', exchange: 'NSE', sector: 'Commodities', currentPrice: 78.45, previousClose: 77.80, openPrice: 77.90, highPrice: 79.10, lowPrice: 77.50, volume: 1258900, marketCap: 2800, week52High: 84.20, week52Low: 62.50 },
    // Bonds
    { symbol: 'GSEC2030', name: 'GOI 7.26% 2030 Bond', type: 'bond', exchange: 'NSE', sector: 'Government', currentPrice: 1048.50, previousClose: 1047.00, openPrice: 1047.50, highPrice: 1049.00, lowPrice: 1046.50, volume: 154200, couponRate: 7.26, faceValue: 1000 },
    { symbol: 'GSEC2032', name: 'GOI 7.41% 2032 Bond', type: 'bond', exchange: 'NSE', sector: 'Government', currentPrice: 1062.80, previousClose: 1061.00, openPrice: 1061.50, highPrice: 1063.50, lowPrice: 1060.50, volume: 98500, couponRate: 7.41, faceValue: 1000 },
    { symbol: 'GSEC2036', name: 'GOI 7.18% 2036 Bond', type: 'bond', exchange: 'NSE', sector: 'Government', currentPrice: 1038.20, previousClose: 1036.50, openPrice: 1037.00, highPrice: 1039.00, lowPrice: 1036.00, volume: 72400, couponRate: 7.18, faceValue: 1000 },
    { symbol: 'SBIBOND', name: 'SBI 8.10% Subordinated Bond', type: 'bond', exchange: 'NSE', sector: 'Banking', currentPrice: 1075.60, previousClose: 1074.00, openPrice: 1074.50, highPrice: 1076.50, lowPrice: 1073.50, volume: 35600, couponRate: 8.10, faceValue: 1000 },
    { symbol: 'HDFCBOND', name: 'HDFC Ltd 8.45% NCD', type: 'bond', exchange: 'NSE', sector: 'NBFC', currentPrice: 1085.30, previousClose: 1083.50, openPrice: 1084.00, highPrice: 1086.00, lowPrice: 1083.00, volume: 28900, couponRate: 8.45, faceValue: 1000 },
    { symbol: 'RECBOND', name: 'REC Ltd 7.79% NCD', type: 'bond', exchange: 'NSE', sector: 'Infrastructure', currentPrice: 1058.40, previousClose: 1056.80, openPrice: 1057.00, highPrice: 1059.50, lowPrice: 1056.50, volume: 19800, couponRate: 7.79, faceValue: 1000 },
    { symbol: 'SGBBOND', name: 'Sovereign Gold Bond 2024-IV', type: 'bond', exchange: 'NSE', sector: 'Commodities', currentPrice: 7845.00, previousClose: 7780.00, openPrice: 7790.00, highPrice: 7870.00, lowPrice: 7770.00, volume: 8500, couponRate: 2.50, faceValue: 5923 },
    // Futures
    { symbol: 'NIFTY25MARFUT', name: 'NIFTY Mar 25 Futures', type: 'futures', exchange: 'NSE', sector: 'Index', currentPrice: 22485.00, previousClose: 22350.00, openPrice: 22380.00, highPrice: 22540.00, lowPrice: 22310.00, volume: 125480, lotSize: 25, underlyingSymbol: 'NIFTY', openInterest: 8542000 },
    { symbol: 'BANKNIFTY25MARFUT', name: 'BANKNIFTY Mar 25 Futures', type: 'futures', exchange: 'NSE', sector: 'Banking', currentPrice: 48250.00, previousClose: 47980.00, openPrice: 48020.00, highPrice: 48420.00, lowPrice: 47850.00, volume: 89650, lotSize: 15, underlyingSymbol: 'BANKNIFTY', openInterest: 4215000 },
    { symbol: 'RELIANCE25MARFUT', name: 'RELIANCE Mar 25 Futures', type: 'futures', exchange: 'NSE', sector: 'Energy', currentPrice: 2950.00, previousClose: 2922.00, openPrice: 2928.00, highPrice: 2965.00, lowPrice: 2915.00, volume: 24580, lotSize: 250, underlyingSymbol: 'RELIANCE', openInterest: 1254800 },
    { symbol: 'CRUDEOIL25MARFUT', name: 'Crude Oil Mar 25 Futures', type: 'futures', exchange: 'MCX', sector: 'Commodities', currentPrice: 6580.00, previousClose: 6520.00, openPrice: 6535.00, highPrice: 6610.00, lowPrice: 6505.00, volume: 45200, lotSize: 100, underlyingSymbol: 'CRUDEOIL', openInterest: 3654000 },
    { symbol: 'GOLD25APRFUT', name: 'Gold Apr 25 Futures', type: 'futures', exchange: 'MCX', sector: 'Commodities', currentPrice: 92450.00, previousClose: 91800.00, openPrice: 91900.00, highPrice: 92650.00, lowPrice: 91750.00, volume: 18540, lotSize: 1, underlyingSymbol: 'GOLD', openInterest: 2145000 },
    // Options
    { symbol: 'NIFTY25MAR22500CE', name: 'NIFTY 22500 CE Mar 25', type: 'options', exchange: 'NSE', sector: 'Index', currentPrice: 185.50, previousClose: 142.00, openPrice: 148.00, highPrice: 198.00, lowPrice: 140.00, volume: 2564800, lotSize: 25, strikePrice: 22500, optionType: 'CE', underlyingSymbol: 'NIFTY', openInterest: 12548000, impliedVolatility: 14.2 },
    { symbol: 'NIFTY25MAR22500PE', name: 'NIFTY 22500 PE Mar 25', type: 'options', exchange: 'NSE', sector: 'Index', currentPrice: 195.80, previousClose: 238.00, openPrice: 232.00, highPrice: 248.00, lowPrice: 188.00, volume: 1985400, lotSize: 25, strikePrice: 22500, optionType: 'PE', underlyingSymbol: 'NIFTY', openInterest: 9854000, impliedVolatility: 15.8 },
    { symbol: 'NIFTY25MAR22000CE', name: 'NIFTY 22000 CE Mar 25', type: 'options', exchange: 'NSE', sector: 'Index', currentPrice: 512.30, previousClose: 465.00, openPrice: 472.00, highPrice: 528.00, lowPrice: 465.00, volume: 1254800, lotSize: 25, strikePrice: 22000, optionType: 'CE', underlyingSymbol: 'NIFTY', openInterest: 8547000, impliedVolatility: 13.5 },
    { symbol: 'NIFTY25MAR23000CE', name: 'NIFTY 23000 CE Mar 25', type: 'options', exchange: 'NSE', sector: 'Index', currentPrice: 45.80, previousClose: 28.50, openPrice: 30.00, highPrice: 52.00, lowPrice: 27.00, volume: 4587200, lotSize: 25, strikePrice: 23000, optionType: 'CE', underlyingSymbol: 'NIFTY', openInterest: 25489000, impliedVolatility: 17.4 },
    { symbol: 'BANKNIFTY25MAR48000CE', name: 'BANKNIFTY 48000 CE Mar 25', type: 'options', exchange: 'NSE', sector: 'Banking', currentPrice: 385.50, previousClose: 312.00, openPrice: 320.00, highPrice: 398.00, lowPrice: 308.00, volume: 985400, lotSize: 15, strikePrice: 48000, optionType: 'CE', underlyingSymbol: 'BANKNIFTY', openInterest: 5248000, impliedVolatility: 16.8 },
    { symbol: 'BANKNIFTY25MAR48000PE', name: 'BANKNIFTY 48000 PE Mar 25', type: 'options', exchange: 'NSE', sector: 'Banking', currentPrice: 398.20, previousClose: 465.00, openPrice: 458.00, highPrice: 472.00, lowPrice: 390.00, volume: 874500, lotSize: 15, strikePrice: 48000, optionType: 'PE', underlyingSymbol: 'BANKNIFTY', openInterest: 4852000, impliedVolatility: 17.2 },
];

// @desc    Get all stocks (with simulated live prices)
// @route   GET /api/stocks
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { type, search } = req.query;
        let stocks;

        try {
            let query = {};
            if (type) query.type = type;
            if (search) query.$or = [
                { symbol: { $regex: search, $options: 'i' } },
                { name: { $regex: search, $options: 'i' } }
            ];
            stocks = await Stock.find(query).sort({ type: 1, symbol: 1 });
            // If DB is empty, fall back to seed data
            if (!stocks || stocks.length === 0) stocks = null;
        } catch (dbErr) {
            stocks = null; // DB unavailable — use in-memory fallback
        }

        // Use in-memory data if DB unavailable or empty
        let stockList = stocks ? stocks.map(s => s.toObject()) : SEED_STOCKS;

        // Filter in-memory if needed
        if (!stocks) {
            if (type) stockList = stockList.filter(s => s.type === type);
            if (search) {
                const q = search.toLowerCase();
                stockList = stockList.filter(s =>
                    s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
                );
            }
        }

        // Simulate live prices
        const liveStocks = stockList.map(s => {
            const livePrice = simulatePrice(s.currentPrice);
            const change = parseFloat((livePrice - s.previousClose).toFixed(2));
            const changePercent = parseFloat(((change / s.previousClose) * 100).toFixed(2));
            return {
                ...s,
                _id: s._id || s.symbol,
                currentPrice: livePrice,
                change,
                changePercent,
                high: Math.max(s.highPrice || livePrice, livePrice),
                low: Math.min(s.lowPrice || livePrice, livePrice),
            };
        });

        res.json(liveStocks);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// @desc    Get single stock by symbol
// @route   GET /api/stocks/:symbol
// @access  Public
router.get('/:symbol', async (req, res) => {
    try {
        let stock = null;
        try {
            const found = await Stock.findOne({ symbol: req.params.symbol.toUpperCase() });
            if (found) stock = found.toObject();
        } catch (dbErr) {
            stock = null;
        }

        // Fallback to in-memory seed data
        if (!stock) {
            stock = SEED_STOCKS.find(s => s.symbol === req.params.symbol.toUpperCase());
        }

        if (!stock) return res.status(404).json({ message: 'Stock not found' });

        const livePrice = simulatePrice(stock.currentPrice);
        const change = parseFloat((livePrice - stock.previousClose).toFixed(2));
        const changePercent = parseFloat(((change / stock.previousClose) * 100).toFixed(2));

        // Generate intraday OHLC data (last 60 candles, 1-min)
        const candles = [];
        let price = stock.openPrice || stock.previousClose;
        const now = new Date();
        for (let i = 60; i >= 0; i--) {
            const candleTime = new Date(now.getTime() - i * 60000);
            const open = price;
            const close = simulatePrice(price);
            const high = Math.max(open, close) * (1 + Math.random() * 0.003);
            const low = Math.min(open, close) * (1 - Math.random() * 0.003);
            candles.push({
                time: candleTime.toISOString(),
                open: parseFloat(open.toFixed(2)),
                high: parseFloat(high.toFixed(2)),
                low: parseFloat(low.toFixed(2)),
                close: parseFloat(close.toFixed(2)),
                volume: Math.floor(Math.random() * 50000 + 10000),
            });
            price = close;
        }

        res.json({
            ...stock,
            currentPrice: livePrice,
            change,
            changePercent,
            candles,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// @desc    Seed database with stocks, bonds, F&O
// @route   POST /api/stocks/seed
// @access  Public (demo)
router.post('/seed', async (req, res) => {
    try {
        await Stock.deleteMany({});

        const stocks = [
            // ─── NSE Large Cap Stocks ───
            { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', type: 'stock', exchange: 'NSE', sector: 'Energy', currentPrice: 2945.50, previousClose: 2920.00, openPrice: 2925.00, highPrice: 2960.00, lowPrice: 2910.00, volume: 8542100, marketCap: 1994000, peRatio: 28.4, week52High: 3217.90, week52Low: 2220.30 },
            { symbol: 'TCS', name: 'Tata Consultancy Services', type: 'stock', exchange: 'NSE', sector: 'Technology', currentPrice: 3812.00, previousClose: 3780.00, openPrice: 3790.00, highPrice: 3845.00, lowPrice: 3775.00, volume: 3241500, marketCap: 1390000, peRatio: 31.2, week52High: 4255.75, week52Low: 3311.00 },
            { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', type: 'stock', exchange: 'NSE', sector: 'Banking', currentPrice: 1682.35, previousClose: 1665.00, openPrice: 1668.00, highPrice: 1695.00, lowPrice: 1660.00, volume: 9856200, marketCap: 1270000, peRatio: 20.1, week52High: 1880.00, week52Low: 1363.55 },
            { symbol: 'INFY', name: 'Infosys Ltd', type: 'stock', exchange: 'NSE', sector: 'Technology', currentPrice: 1825.60, previousClose: 1808.00, openPrice: 1812.00, highPrice: 1840.00, lowPrice: 1800.00, volume: 5123400, marketCap: 760000, peRatio: 26.8, week52High: 2006.45, week52Low: 1358.35 },
            { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', type: 'stock', exchange: 'NSE', sector: 'Banking', currentPrice: 1248.75, previousClose: 1235.00, openPrice: 1238.00, highPrice: 1258.00, lowPrice: 1230.00, volume: 12547800, marketCap: 878000, peRatio: 18.5, week52High: 1351.00, week52Low: 970.65 },
            { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', type: 'stock', exchange: 'NSE', sector: 'FMCG', currentPrice: 2378.90, previousClose: 2360.00, openPrice: 2362.00, highPrice: 2390.00, lowPrice: 2350.00, volume: 2145600, marketCap: 558000, peRatio: 58.2, week52High: 2860.00, week52Low: 2172.40 },
            { symbol: 'ITC', name: 'ITC Ltd', type: 'stock', exchange: 'NSE', sector: 'FMCG', currentPrice: 428.50, previousClose: 422.00, openPrice: 423.00, highPrice: 432.00, lowPrice: 420.00, volume: 18956300, marketCap: 534000, peRatio: 27.5, week52High: 528.50, week52Low: 399.35 },
            { symbol: 'SBIN', name: 'State Bank of India', type: 'stock', exchange: 'NSE', sector: 'Banking', currentPrice: 812.45, previousClose: 800.00, openPrice: 803.00, highPrice: 820.00, lowPrice: 798.00, volume: 22145800, marketCap: 725000, peRatio: 12.4, week52High: 912.10, week52Low: 600.65 },
            { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', type: 'stock', exchange: 'NSE', sector: 'Telecom', currentPrice: 1645.30, previousClose: 1628.00, openPrice: 1632.00, highPrice: 1658.00, lowPrice: 1620.00, volume: 4523100, marketCap: 978000, peRatio: 85.3, week52High: 1779.00, week52Low: 1095.00 },
            { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', type: 'stock', exchange: 'NSE', sector: 'Banking', currentPrice: 1892.60, previousClose: 1875.00, openPrice: 1878.00, highPrice: 1905.00, lowPrice: 1870.00, volume: 3258900, marketCap: 376000, peRatio: 23.6, week52High: 2160.00, week52Low: 1543.85 },
            { symbol: 'LT', name: 'Larsen & Toubro Ltd', type: 'stock', exchange: 'NSE', sector: 'Infrastructure', currentPrice: 3548.75, previousClose: 3520.00, openPrice: 3525.00, highPrice: 3565.00, lowPrice: 3510.00, volume: 1985400, marketCap: 487000, peRatio: 34.2, week52High: 3963.00, week52Low: 2720.55 },
            { symbol: 'AXISBANK', name: 'Axis Bank Ltd', type: 'stock', exchange: 'NSE', sector: 'Banking', currentPrice: 1085.20, previousClose: 1072.00, openPrice: 1075.00, highPrice: 1095.00, lowPrice: 1068.00, volume: 8745200, marketCap: 335000, peRatio: 15.8, week52High: 1339.65, week52Low: 995.00 },
            { symbol: 'WIPRO', name: 'Wipro Ltd', type: 'stock', exchange: 'NSE', sector: 'Technology', currentPrice: 528.40, previousClose: 522.00, openPrice: 523.00, highPrice: 532.00, lowPrice: 520.00, volume: 7456800, marketCap: 275000, peRatio: 22.1, week52High: 612.00, week52Low: 420.00 },
            { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', type: 'stock', exchange: 'NSE', sector: 'Auto', currentPrice: 945.30, previousClose: 935.00, openPrice: 938.00, highPrice: 958.00, lowPrice: 930.00, volume: 14236500, marketCap: 349000, peRatio: 11.2, week52High: 1179.00, week52Low: 637.60 },
            { symbol: 'MARUTI', name: 'Maruti Suzuki India', type: 'stock', exchange: 'NSE', sector: 'Auto', currentPrice: 12485.00, previousClose: 12350.00, openPrice: 12380.00, highPrice: 12540.00, lowPrice: 12320.00, volume: 456800, marketCap: 372000, peRatio: 29.8, week52High: 13680.00, week52Low: 9892.00 },
            { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical', type: 'stock', exchange: 'NSE', sector: 'Pharma', currentPrice: 1758.90, previousClose: 1740.00, openPrice: 1745.00, highPrice: 1770.00, lowPrice: 1735.00, volume: 2145600, marketCap: 420000, peRatio: 38.5, week52High: 1960.00, week52Low: 1158.00 },
            { symbol: 'ADANIPORTS', name: 'Adani Ports & SEZ', type: 'stock', exchange: 'NSE', sector: 'Infrastructure', currentPrice: 1362.45, previousClose: 1345.00, openPrice: 1348.00, highPrice: 1375.00, lowPrice: 1340.00, volume: 3654200, marketCap: 295000, peRatio: 32.1, week52High: 1621.40, week52Low: 968.90 },
            { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', type: 'stock', exchange: 'NSE', sector: 'NBFC', currentPrice: 7285.60, previousClose: 7210.00, openPrice: 7225.00, highPrice: 7310.00, lowPrice: 7190.00, volume: 1254800, marketCap: 440000, peRatio: 34.8, week52High: 8192.00, week52Low: 6198.00 },
            { symbol: 'ASIANPAINT', name: 'Asian Paints Ltd', type: 'stock', exchange: 'NSE', sector: 'Paints', currentPrice: 2645.80, previousClose: 2620.00, openPrice: 2625.00, highPrice: 2660.00, lowPrice: 2610.00, volume: 1876500, marketCap: 253000, peRatio: 52.4, week52High: 3394.95, week52Low: 2223.00 },
            { symbol: 'NTPC', name: 'NTPC Ltd', type: 'stock', exchange: 'NSE', sector: 'Utilities', currentPrice: 368.25, previousClose: 362.00, openPrice: 363.00, highPrice: 372.00, lowPrice: 360.00, volume: 25412300, marketCap: 357000, peRatio: 18.4, week52High: 448.45, week52Low: 229.90 },
            { symbol: 'NESTLEIND', name: 'Nestle India Ltd', type: 'stock', exchange: 'NSE', sector: 'FMCG', currentPrice: 2298.50, previousClose: 2275.00, openPrice: 2280.00, highPrice: 2312.00, lowPrice: 2268.00, volume: 854200, marketCap: 221000, peRatio: 72.8, week52High: 2778.00, week52Low: 2112.00 },
            { symbol: 'JIOFIN', name: 'Jio Financial Services', type: 'stock', exchange: 'NSE', sector: 'Financials', currentPrice: 298.45, previousClose: 295.00, openPrice: 296.00, highPrice: 302.00, lowPrice: 293.00, volume: 8954100, marketCap: 189000, peRatio: 0, week52High: 394.70, week52Low: 218.30 },
            { symbol: 'ADANIPOWER', name: 'Adani Power Ltd', type: 'stock', exchange: 'NSE', sector: 'Utilities', currentPrice: 582.30, previousClose: 575.00, openPrice: 577.00, highPrice: 590.00, lowPrice: 572.00, volume: 9874300, marketCap: 224000, peRatio: 8.5, week52High: 871.90, week52Low: 418.30 },

            // ─── ETFs ───
            { symbol: 'NIFTYBEES', name: 'Nippon Nifty BeES ETF', type: 'etf', exchange: 'NSE', sector: 'Index', currentPrice: 248.50, previousClose: 246.00, openPrice: 246.50, highPrice: 249.80, lowPrice: 245.20, volume: 6254800, marketCap: 29800, peRatio: 22.1, week52High: 259.74, week52Low: 195.48 },
            { symbol: 'GOLDBEES', name: 'Nippon Gold BeES ETF', type: 'etf', exchange: 'NSE', sector: 'Commodities', currentPrice: 62.85, previousClose: 62.10, openPrice: 62.20, highPrice: 63.20, lowPrice: 61.90, volume: 4521300, marketCap: 8200, week52High: 68.50, week52Low: 52.30 },
            { symbol: 'BANKBEES', name: 'Nippon Bank BeES ETF', type: 'etf', exchange: 'NSE', sector: 'Banking', currentPrice: 498.20, previousClose: 493.00, openPrice: 494.00, highPrice: 500.50, lowPrice: 492.00, volume: 2145600, marketCap: 12400, peRatio: 14.5, week52High: 545.60, week52Low: 389.00 },
            { symbol: 'ITBEES', name: 'Nippon IT BeES ETF', type: 'etf', exchange: 'NSE', sector: 'Technology', currentPrice: 42.85, previousClose: 42.20, openPrice: 42.30, highPrice: 43.10, lowPrice: 42.00, volume: 3658200, marketCap: 4500, peRatio: 28.6, week52High: 47.20, week52Low: 34.50 },
            { symbol: 'SILVERBEES', name: 'Mirae Silver ETF', type: 'etf', exchange: 'NSE', sector: 'Commodities', currentPrice: 78.45, previousClose: 77.80, openPrice: 77.90, highPrice: 79.10, lowPrice: 77.50, volume: 1258900, marketCap: 2800, week52High: 84.20, week52Low: 62.50 },

            // ─── Bonds / G-Secs ───
            { symbol: 'GSEC2030', name: 'GOI 7.26% 2030 Bond', type: 'bond', exchange: 'NSE', sector: 'Government', currentPrice: 1048.50, previousClose: 1047.00, openPrice: 1047.50, highPrice: 1049.00, lowPrice: 1046.50, volume: 154200, couponRate: 7.26, maturityDate: new Date('2030-01-18'), faceValue: 1000 },
            { symbol: 'GSEC2032', name: 'GOI 7.41% 2032 Bond', type: 'bond', exchange: 'NSE', sector: 'Government', currentPrice: 1062.80, previousClose: 1061.00, openPrice: 1061.50, highPrice: 1063.50, lowPrice: 1060.50, volume: 98500, couponRate: 7.41, maturityDate: new Date('2032-12-22'), faceValue: 1000 },
            { symbol: 'GSEC2036', name: 'GOI 7.18% 2036 Bond', type: 'bond', exchange: 'NSE', sector: 'Government', currentPrice: 1038.20, previousClose: 1036.50, openPrice: 1037.00, highPrice: 1039.00, lowPrice: 1036.00, volume: 72400, couponRate: 7.18, maturityDate: new Date('2036-08-14'), faceValue: 1000 },
            { symbol: 'SBIBOND', name: 'SBI 8.10% Subordinated Bond', type: 'bond', exchange: 'NSE', sector: 'Banking', currentPrice: 1075.60, previousClose: 1074.00, openPrice: 1074.50, highPrice: 1076.50, lowPrice: 1073.50, volume: 35600, couponRate: 8.10, maturityDate: new Date('2029-03-15'), faceValue: 1000 },
            { symbol: 'HDFCBOND', name: 'HDFC Ltd 8.45% NCD', type: 'bond', exchange: 'NSE', sector: 'NBFC', currentPrice: 1085.30, previousClose: 1083.50, openPrice: 1084.00, highPrice: 1086.00, lowPrice: 1083.00, volume: 28900, couponRate: 8.45, maturityDate: new Date('2028-09-22'), faceValue: 1000 },
            { symbol: 'RECBOND', name: 'REC Ltd 7.79% NCD', type: 'bond', exchange: 'NSE', sector: 'Infrastructure', currentPrice: 1058.40, previousClose: 1056.80, openPrice: 1057.00, highPrice: 1059.50, lowPrice: 1056.50, volume: 19800, couponRate: 7.79, maturityDate: new Date('2031-06-20'), faceValue: 1000 },
            { symbol: 'SGBBOND', name: 'Sovereign Gold Bond 2024-IV', type: 'bond', exchange: 'NSE', sector: 'Commodities', currentPrice: 7845.00, previousClose: 7780.00, openPrice: 7790.00, highPrice: 7870.00, lowPrice: 7770.00, volume: 8500, couponRate: 2.50, maturityDate: new Date('2032-04-01'), faceValue: 5923 },

            // ─── Futures ───
            { symbol: 'NIFTY25MARFUT', name: 'NIFTY Mar 25 Futures', type: 'futures', exchange: 'NSE', sector: 'Index', currentPrice: 22485.00, previousClose: 22350.00, openPrice: 22380.00, highPrice: 22540.00, lowPrice: 22310.00, volume: 125480, lotSize: 25, expiryDate: new Date('2025-03-27'), underlyingSymbol: 'NIFTY', openInterest: 8542000 },
            { symbol: 'BANKNIFTY25MARFUT', name: 'BANKNIFTY Mar 25 Futures', type: 'futures', exchange: 'NSE', sector: 'Banking', currentPrice: 48250.00, previousClose: 47980.00, openPrice: 48020.00, highPrice: 48420.00, lowPrice: 47850.00, volume: 89650, lotSize: 15, expiryDate: new Date('2025-03-27'), underlyingSymbol: 'BANKNIFTY', openInterest: 4215000 },
            { symbol: 'RELIANCE25MARFUT', name: 'RELIANCE Mar 25 Futures', type: 'futures', exchange: 'NSE', sector: 'Energy', currentPrice: 2950.00, previousClose: 2922.00, openPrice: 2928.00, highPrice: 2965.00, lowPrice: 2915.00, volume: 24580, lotSize: 250, expiryDate: new Date('2025-03-27'), underlyingSymbol: 'RELIANCE', openInterest: 1254800 },
            { symbol: 'CRUDEOIL25MARFUT', name: 'Crude Oil Mar 25 Futures', type: 'futures', exchange: 'MCX', sector: 'Commodities', currentPrice: 6580.00, previousClose: 6520.00, openPrice: 6535.00, highPrice: 6610.00, lowPrice: 6505.00, volume: 45200, lotSize: 100, expiryDate: new Date('2025-03-19'), underlyingSymbol: 'CRUDEOIL', openInterest: 3654000 },
            { symbol: 'GOLD25APRFUT', name: 'Gold Apr 25 Futures', type: 'futures', exchange: 'MCX', sector: 'Commodities', currentPrice: 92450.00, previousClose: 91800.00, openPrice: 91900.00, highPrice: 92650.00, lowPrice: 91750.00, volume: 18540, lotSize: 1, expiryDate: new Date('2025-04-05'), underlyingSymbol: 'GOLD', openInterest: 2145000 },

            // ─── Options ───
            { symbol: 'NIFTY25MAR22500CE', name: 'NIFTY 22500 CE Mar 25', type: 'options', exchange: 'NSE', sector: 'Index', currentPrice: 185.50, previousClose: 142.00, openPrice: 148.00, highPrice: 198.00, lowPrice: 140.00, volume: 2564800, lotSize: 25, expiryDate: new Date('2025-03-27'), strikePrice: 22500, optionType: 'CE', underlyingSymbol: 'NIFTY', openInterest: 12548000, impliedVolatility: 14.2 },
            { symbol: 'NIFTY25MAR22500PE', name: 'NIFTY 22500 PE Mar 25', type: 'options', exchange: 'NSE', sector: 'Index', currentPrice: 195.80, previousClose: 238.00, openPrice: 232.00, highPrice: 248.00, lowPrice: 188.00, volume: 1985400, lotSize: 25, expiryDate: new Date('2025-03-27'), strikePrice: 22500, optionType: 'PE', underlyingSymbol: 'NIFTY', openInterest: 9854000, impliedVolatility: 15.8 },
            { symbol: 'NIFTY25MAR22000CE', name: 'NIFTY 22000 CE Mar 25', type: 'options', exchange: 'NSE', sector: 'Index', currentPrice: 512.30, previousClose: 465.00, openPrice: 472.00, highPrice: 528.00, lowPrice: 465.00, volume: 1254800, lotSize: 25, expiryDate: new Date('2025-03-27'), strikePrice: 22000, optionType: 'CE', underlyingSymbol: 'NIFTY', openInterest: 8547000, impliedVolatility: 13.5 },
            { symbol: 'NIFTY25MAR23000CE', name: 'NIFTY 23000 CE Mar 25', type: 'options', exchange: 'NSE', sector: 'Index', currentPrice: 45.80, previousClose: 28.50, openPrice: 30.00, highPrice: 52.00, lowPrice: 27.00, volume: 4587200, lotSize: 25, expiryDate: new Date('2025-03-27'), strikePrice: 23000, optionType: 'CE', underlyingSymbol: 'NIFTY', openInterest: 25489000, impliedVolatility: 17.4 },
            { symbol: 'BANKNIFTY25MAR48000CE', name: 'BANKNIFTY 48000 CE Mar 25', type: 'options', exchange: 'NSE', sector: 'Banking', currentPrice: 385.50, previousClose: 312.00, openPrice: 320.00, highPrice: 398.00, lowPrice: 308.00, volume: 985400, lotSize: 15, expiryDate: new Date('2025-03-27'), strikePrice: 48000, optionType: 'CE', underlyingSymbol: 'BANKNIFTY', openInterest: 5248000, impliedVolatility: 16.8 },
            { symbol: 'BANKNIFTY25MAR48000PE', name: 'BANKNIFTY 48000 PE Mar 25', type: 'options', exchange: 'NSE', sector: 'Banking', currentPrice: 398.20, previousClose: 465.00, openPrice: 458.00, highPrice: 472.00, lowPrice: 390.00, volume: 874500, lotSize: 15, expiryDate: new Date('2025-03-27'), strikePrice: 48000, optionType: 'PE', underlyingSymbol: 'BANKNIFTY', openInterest: 4852000, impliedVolatility: 17.2 },
        ];

        await Stock.insertMany(stocks);
        res.json({ message: `${stocks.length} stocks/ETFs/bonds/F&O seeded successfully` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Seed failed', error: error.message });
    }
});

module.exports = router;
