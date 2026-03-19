const axios = require('axios');
const { TOP_TICKERS } = require('../constants/tickers');

/**
 * Search symbols from Yahoo Finance API
 */
async function searchYahooSymbols(query) {
    try {
        const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=10&newsCount=0&listsCount=0`;
        const response = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        const quotes = response.data.quotes || [];

        // Filter for Indian equities/ETFs/Indices on NSE (NSI) or BSE (BSE)
        return quotes
            .filter(q => (q.exchange === 'NSI' || q.exchange === 'BSE' || q.exchDisp === 'NSE' || q.exchDisp === 'BSE') &&
                (q.quoteType === 'EQUITY' || q.quoteType === 'ETF' || q.quoteType === 'INDEX'))
            .map(q => q.symbol);
    } catch (error) {
        console.error('Yahoo search error:', error.message);
        return [];
    }
}

/**
 * Fetch live quote from Yahoo Finance
 */
async function fetchYahooQuote(symbol) {
    try {
        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1m&range=1d`;
        const response = await axios.get(url);
        const result = response.data.chart.result[0];
        if (!result || !result.meta) return null;

        const meta = result.meta;
        let cleanSymbol = meta.symbol.replace('.NS', '').replace('.BO', '');
        let cleanName = meta.longName || meta.shortName || cleanSymbol;

        if (meta.symbol === '^NSEI') { cleanSymbol = 'NIFTY 50'; cleanName = 'NIFTY 50 Index'; }
        if (meta.symbol === '^NSEBANK') { cleanSymbol = 'BANK NIFTY'; cleanName = 'BANK NIFTY Index'; }

        return {
            symbol: cleanSymbol,
            rawSymbol: meta.symbol,
            name: cleanName,
            currentPrice: meta.regularMarketPrice,
            previousClose: meta.previousClose || meta.chartPreviousClose,
            change: parseFloat((meta.regularMarketPrice - (meta.previousClose || meta.chartPreviousClose)).toFixed(2)),
            changePercent: parseFloat((((meta.regularMarketPrice - (meta.previousClose || meta.chartPreviousClose)) / (meta.previousClose || meta.chartPreviousClose)) * 100).toFixed(2)),
            high: meta.regularMarketDayHigh || meta.regularMarketPrice,
            low: meta.regularMarketDayLow || meta.regularMarketPrice,
            volume: meta.regularMarketVolume,
            exchange: meta.fullExchangeName || meta.exchangeName,
            type: meta.instrumentType === 'INDEX' ? 'index' : (meta.symbol.includes('BEES') ? 'etf' : 'stock'),
            week52High: meta.fiftyTwoWeekHigh,
            week52Low: meta.fiftyTwoWeekLow
        };
    } catch (error) {
        console.error(`Error fetching Yahoo quote for ${symbol}:`, error.message);
        return null;
    }
}

async function fetchYahooDetail(symbol) {
    try {
        const yahooSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}?interval=1m&range=1d`;
        const response = await axios.get(url);
        const result = response.data.chart.result[0];
        if (!result || !result.meta) return null;

        const meta = result.meta;
        const auto = result.indicators.quote[0];
        const timestamps = result.timestamp;

        const candles = timestamps ? timestamps.map((ts, i) => ({
            time: new Date(ts * 1000).toISOString(),
            open: parseFloat(auto.open[i]?.toFixed(2)),
            high: parseFloat(auto.high[i]?.toFixed(2)),
            low: parseFloat(auto.low[i]?.toFixed(2)),
            close: parseFloat(auto.close[i]?.toFixed(2)),
            volume: auto.volume[i]
        })).filter(c => c.close !== null) : [];

        return {
            symbol: meta.symbol.replace('.NS', '').replace('.BO', ''),
            rawSymbol: meta.symbol,
            name: meta.longName || meta.shortName || meta.symbol,
            currentPrice: meta.regularMarketPrice,
            previousClose: meta.previousClose || meta.chartPreviousClose,
            change: parseFloat((meta.regularMarketPrice - (meta.previousClose || meta.chartPreviousClose)).toFixed(2)),
            changePercent: parseFloat((((meta.regularMarketPrice - (meta.previousClose || meta.chartPreviousClose)) / (meta.previousClose || meta.chartPreviousClose)) * 100).toFixed(2)),
            high: meta.regularMarketDayHigh || meta.regularMarketPrice,
            low: meta.regularMarketDayLow || meta.regularMarketPrice,
            volume: meta.regularMarketVolume,
            exchange: meta.fullExchangeName || meta.exchangeName,
            type: meta.instrumentType === 'INDEX' ? 'index' : (meta.symbol.includes('BEES') ? 'etf' : 'stock'),
            candles
        };
    } catch (error) {
        console.error(`Error fetching Yahoo detail for ${symbol}:`, error.message);
        return null;
    }
}

module.exports = {
    TOP_TICKERS,
    searchYahooSymbols,
    fetchYahooQuote,
    fetchYahooDetail
};

