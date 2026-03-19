const Stock = require('../models/Stock');
const { searchYahooSymbols, fetchYahooQuote, fetchYahooDetail, TOP_TICKERS } = require('../utils/yahooApi');

// @desc    Get all stocks (Real-time from Yahoo Finance)
const getAllStocks = async (req, res) => {
    try {
        const { type, search } = req.query;

        let tickersToFetch = TOP_TICKERS;

        if (search && search.trim().length > 0) {
            const searchResults = await searchYahooSymbols(search);
            if (searchResults.length > 0) {
                tickersToFetch = searchResults;
            } else {
                const searchTicker = search.toUpperCase().includes('.') ? search.toUpperCase() : `${search.toUpperCase()}.NS`;
                tickersToFetch = [searchTicker];
            }
        }

        const quotes = await Promise.all(tickersToFetch.map(ticker => fetchYahooQuote(ticker)));
        let liveStocks = quotes.filter(q => q !== null);

        if (type) {
            liveStocks = liveStocks.filter(s => s.type === type);
        }

        liveStocks = liveStocks.map(s => ({
            ...s,
            _id: s.rawSymbol || s.symbol,
            sparkPrices: [s.previousClose, s.currentPrice]
        }));

        res.json(liveStocks);
    } catch (error) {
        console.error('Error fetching market data:', error.message);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get single stock detail
const getStockDetail = async (req, res) => {
    try {
        const symbol = req.params.symbol;
        const detail = await fetchYahooDetail(symbol);
        if (!detail) {
            return res.status(404).json({ message: 'Instrument not found' });
        }
        res.json(detail);
    } catch (error) {
        console.error(`Error fetching Yahoo detail for ${symbol}:`, error.message);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Seed database (demo)
const seedStocks = async (req, res) => {
    try {
        await Stock.deleteMany({});

        const stocks = [
            { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', type: 'stock', exchange: 'NSE', sector: 'Energy', currentPrice: 2945.50, previousClose: 2920.00, openPrice: 2925.00, highPrice: 2960.00, lowPrice: 2910.00, volume: 8542100, marketCap: 1994000, peRatio: 28.4, week52High: 3217.90, week52Low: 2220.30 },
            { symbol: 'TCS', name: 'Tata Consultancy Services', type: 'stock', exchange: 'NSE', sector: 'Technology', currentPrice: 3812.00, previousClose: 3780.00, openPrice: 3790.00, highPrice: 3845.00, lowPrice: 3775.00, volume: 3241500, marketCap: 1390000, peRatio: 31.2, week52High: 4255.75, week52Low: 3311.00 },
            { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', type: 'stock', exchange: 'NSE', sector: 'Banking', currentPrice: 1682.35, previousClose: 1665.00, openPrice: 1668.00, highPrice: 1695.00, lowPrice: 1660.00, volume: 9856200, marketCap: 1270000, peRatio: 20.1, week52High: 1880.00, week52Low: 1363.55 },
            // ... Truncated for brevity; add full list from original stocks.js as needed
            // In production, load from JSON file
        ];

        await Stock.insertMany(stocks);
        res.json({ message: `${stocks.length} stocks seeded successfully` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Seed failed', error: error.message });
    }
};

module.exports = {
    getAllStocks,
    getStockDetail,
    seedStocks
};

