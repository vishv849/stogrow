const Stock = require('../models/Stock');
const { searchYahooSymbols, fetchYahooQuotesBulk, fetchYahooDetail, TOP_TICKERS } = require('../utils/yahooApi');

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

        // Use bulk fetch for much better performance
        let liveStocks = await fetchYahooQuotesBulk(tickersToFetch);

        if (type) {
            liveStocks = liveStocks.filter(s => s.type === type);
        }

        // Add dummy sparkline data for UI (last price and current price)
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

// @desc    Seed database with live data from TOP_TICKERS
const seedStocks = async (req, res) => {
    try {
        console.log('Seeding stocks from TOP_TICKERS...');
        // Fetch live data for all top tickers to seed the DB
        const liveData = await fetchYahooQuotesBulk(TOP_TICKERS);
        
        if (!liveData || liveData.length === 0) {
            throw new Error('Failed to fetch live data for seeding');
        }

        await Stock.deleteMany({});
        
        const stocksToInsert = liveData.map(s => ({
            symbol: s.symbol,
            name: s.name,
            type: s.type,
            exchange: s.exchange.includes('NSI') || s.exchange.includes('NSE') ? 'NSE' : 'BSE',
            currentPrice: s.currentPrice,
            previousClose: s.previousClose,
            volume: s.volume,
            marketCap: s.marketCap,
            peRatio: s.peRatio,
            week52High: s.week52High,
            week52Low: s.week52Low
        }));

        await Stock.insertMany(stocksToInsert);
        
        res.json({ 
            message: `${stocksToInsert.length} stocks seeded successfully from live market data`,
            count: stocksToInsert.length 
        });
    } catch (error) {
        console.error('Seed failed:', error.message);
        res.status(500).json({ message: 'Seed failed', error: error.message });
    }
};

module.exports = {
    getAllStocks,
    getStockDetail,
    seedStocks
};
