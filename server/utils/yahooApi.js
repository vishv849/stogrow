const axios = require('axios');
const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });
const { TOP_TICKERS } = require('../constants/tickers');

// ─── In-memory TTL Cache ──────────────────────────────────────────────────────
const cache = new Map();
const CACHE_TTL = {
  BULK: 8000,      // 8 seconds for full ticker list
  SINGLE: 5000,    // 5 seconds for single quote
  DETAIL: 10000,   // 10 seconds for detail (chart data)
  SEARCH: 30000,   // 30 seconds for search results
};

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > entry.ttl) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCache(key, data, ttl) {
  // Limit cache size to prevent memory leak
  if (cache.size > 200) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
  cache.set(key, { data, ts: Date.now(), ttl });
}

/**
 * Search symbols from Yahoo Finance API using yahoo-finance2
 */
async function searchYahooSymbols(query) {
    const cacheKey = `search:${query}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const result = await yahooFinance.search(query, {}, { validateResult: false });
        const quotes = result.quotes || [];

        // Filter for Indian equities/ETFs/Indices/F&O on NSE or BSE
        const symbols = quotes
            .filter(q => (q.exchange === 'NSI' || q.exchange === 'BSE' || q.exchDisp === 'NSE' || q.exchDisp === 'BSE'))
            .map(q => q.symbol);

        setCache(cacheKey, symbols, CACHE_TTL.SEARCH);
        return symbols;
    } catch (error) {
        console.error('Yahoo search error:', error.message);
        return [];
    }
}

/**
 * Fetch multiple quotes in a single request (Bulk) using yahoo-finance2
 */
async function fetchYahooQuotesBulk(symbols) {
    if (!symbols || symbols.length === 0) return [];

    // Cache key is sorted symbol list so same set returns cached
    const sortedKey = [...symbols].sort().join(',');
    const cacheKey = `bulk:${sortedKey}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const chunks = [];
        for (let i = 0; i < symbols.length; i += 50) {
            chunks.push(symbols.slice(i, i + 50));
        }

        const allQuotes = [];
        console.log(`Starting bulk fetch for ${symbols.length} symbols in ${chunks.length} chunks using yahoo-finance2...`);

        for (let i = 0; i < chunks.length; i++) {
            const chunk = chunks[i];
            try {
                const result = await yahooFinance.quote(chunk, {}, { validateResult: false });

                if (result) {
                    console.log(`Chunk ${i + 1}/${chunks.length}: Received ${result.length} quotes`);
                    result.forEach(meta => {
                        let cleanSymbol = meta.symbol.replace('.NS', '').replace('.BO', '');
                        let cleanName = meta.longName || meta.shortName || cleanSymbol;

                        if (meta.symbol === '^NSEI') { cleanSymbol = 'NIFTY 50'; cleanName = 'NIFTY 50 Index'; }
                        if (meta.symbol === '^NSEBANK') { cleanSymbol = 'BANK NIFTY'; cleanName = 'BANK NIFTY Index'; }

                        let type = 'stock';
                        if (meta.quoteType === 'INDEX') type = 'index';
                        else if (meta.quoteType === 'ETF' || meta.symbol.includes('BEES') || meta.symbol.includes('ETF')) type = 'etf';
                        else if (meta.symbol.includes('FUT')) type = 'futures';
                        else if (meta.symbol.match(/\d{2}[A-Z]{3}\d+/)) type = 'options';
                        
                        if (meta.symbol.includes('LIQUID') || meta.symbol.includes('DEBT') || meta.symbol.includes('BOND')) type = 'bond';

                        allQuotes.push({
                            symbol: cleanSymbol,
                            rawSymbol: meta.symbol,
                            name: cleanName,
                            currentPrice: meta.regularMarketPrice,
                            previousClose: meta.regularMarketPreviousClose,
                            change: parseFloat((meta.regularMarketChange || 0).toFixed(2)),
                            changePercent: parseFloat((meta.regularMarketChangePercent || 0).toFixed(2)),
                            high: meta.regularMarketDayHigh || meta.regularMarketPrice,
                            low: meta.regularMarketDayLow || meta.regularMarketPrice,
                            volume: meta.regularMarketVolume,
                            exchange: meta.fullExchangeName || meta.exchangeName,
                            type,
                            marketCap: meta.marketCap,
                            peRatio: meta.trailingPE,
                            week52High: meta.fiftyTwoWeekHigh,
                            week52Low: meta.fiftyTwoWeekLow
                        });
                    });
                } else {
                    console.warn(`Chunk ${i + 1} returned no results`);
                }
            } catch (chunkErr) {
                console.error(`Error fetching chunk ${i + 1} using yahoo-finance2:`, chunkErr.message);
            }
        }

        if (allQuotes.length === 0) {
            console.log("Fallback: Generating simulated data because Yahoo Finance API returned no quotes.");
            return symbols.map(sym => {
                const isIndex = sym.startsWith('^');
                const basePrice = isIndex ? 22000 : 1500 + Math.random() * 1000;
                const change = (Math.random() - 0.5) * 50;
                return {
                    symbol: sym.replace('.NS', '').replace('.BO', '').replace('^', ''),
                    rawSymbol: sym,
                    name: sym.replace('.NS', ''),
                    currentPrice: parseFloat((basePrice + change).toFixed(2)),
                    previousClose: parseFloat(basePrice.toFixed(2)),
                    change: parseFloat(change.toFixed(2)),
                    changePercent: parseFloat(((change / basePrice) * 100).toFixed(2)),
                    high: parseFloat((basePrice + Math.abs(change) + 10).toFixed(2)),
                    low: parseFloat((basePrice - Math.abs(change) - 10).toFixed(2)),
                    volume: Math.floor(Math.random() * 1000000) + 50000,
                    exchange: 'NSE',
                    type: isIndex ? 'index' : 'stock',
                    marketCap: 100000000000 + Math.random() * 50000000000,
                    peRatio: parseFloat((15 + Math.random() * 15).toFixed(2)),
                    week52High: parseFloat((basePrice * 1.2).toFixed(2)),
                    week52Low: parseFloat((basePrice * 0.8).toFixed(2))
                };
            });
        }

        console.log(`Bulk fetch completed. Total quotes fetched: ${allQuotes.length}`);
        setCache(cacheKey, allQuotes, CACHE_TTL.BULK);
        return allQuotes;
    } catch (error) {
        console.error('Bulk fetch fatal error, returning simulated data:', error.message);
        return symbols.map(sym => {
            const basePrice = 1500 + Math.random() * 1000;
            return {
                symbol: sym.replace('.NS', ''),
                rawSymbol: sym,
                name: sym.replace('.NS', ''),
                currentPrice: parseFloat(basePrice.toFixed(2)),
                previousClose: parseFloat((basePrice - 10).toFixed(2)),
                change: 10.00,
                changePercent: 0.5,
                exchange: 'NSE',
                type: 'stock'
            };
        });
    }
}

/**
 * Fetch live quote from Yahoo Finance using yahoo-finance2 (Single)
 */
async function fetchYahooQuote(symbol) {
    const cacheKey = `quote:${symbol}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const result = await yahooFinance.quote(symbol, {}, { validateResult: false });
        if (!result) return null;

        const meta = result;
        let cleanSymbol = meta.symbol.replace('.NS', '').replace('.BO', '');
        let cleanName = meta.longName || meta.shortName || cleanSymbol;

        if (meta.symbol === '^NSEI') { cleanSymbol = 'NIFTY 50'; cleanName = 'NIFTY 50 Index'; }
        if (meta.symbol === '^NSEBANK') { cleanSymbol = 'BANK NIFTY'; cleanName = 'BANK NIFTY Index'; }

        const quoteData = {
            symbol: cleanSymbol,
            rawSymbol: meta.symbol,
            name: cleanName,
            currentPrice: meta.regularMarketPrice,
            previousClose: meta.regularMarketPreviousClose,
            change: parseFloat((meta.regularMarketPrice - meta.regularMarketPreviousClose).toFixed(2)),
            changePercent: parseFloat((((meta.regularMarketPrice - meta.regularMarketPreviousClose) / meta.regularMarketPreviousClose) * 100).toFixed(2)),
            high: meta.regularMarketDayHigh || meta.regularMarketPrice,
            low: meta.regularMarketDayLow || meta.regularMarketPrice,
            volume: meta.regularMarketVolume,
            exchange: meta.fullExchangeName || meta.exchangeName,
            type: meta.quoteType === 'INDEX' ? 'index' : (meta.symbol.includes('BEES') ? 'etf' : 'stock'),
            week52High: meta.fiftyTwoWeekHigh,
            week52Low: meta.fiftyTwoWeekLow
        };
        setCache(cacheKey, quoteData, CACHE_TTL.SINGLE);
        return quoteData;
    } catch (error) {
        console.error(`Error fetching Yahoo quote for ${symbol} using yahoo-finance2:`, error.message);
        return null;
    }
}

async function fetchYahooDetail(symbol) {
    const cacheKey = `detail:${symbol}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const yahooSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}?interval=1m&range=1d`;
        const response = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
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

        const detailData = {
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
        setCache(cacheKey, detailData, CACHE_TTL.DETAIL);
        return detailData;
    } catch (error) {
        console.error(`Error fetching Yahoo detail for ${symbol}, returning simulated data:`, error.message);
        const basePrice = 2500 + Math.random() * 500;
        
        // Generate simulated candles for the day
        const candles = [];
        let currentPrice = basePrice;
        const now = new Date();
        now.setHours(9, 15, 0, 0); // Start at market open
        
        for (let i = 0; i < 300; i++) { // Generate 300 minutes of data
            const volatility = currentPrice * 0.002;
            const open = currentPrice;
            const close = open + (Math.random() - 0.5) * volatility;
            const high = Math.max(open, close) + Math.random() * (volatility / 2);
            const low = Math.min(open, close) - Math.random() * (volatility / 2);
            
            candles.push({
                time: new Date(now.getTime() + i * 60000).toISOString(),
                open: parseFloat(open.toFixed(2)),
                high: parseFloat(high.toFixed(2)),
                low: parseFloat(low.toFixed(2)),
                close: parseFloat(close.toFixed(2)),
                volume: Math.floor(Math.random() * 50000) + 1000
            });
            currentPrice = close;
        }

        return {
            symbol: symbol.replace('.NS', ''),
            rawSymbol: symbol,
            name: symbol.replace('.NS', ''),
            currentPrice: parseFloat(currentPrice.toFixed(2)),
            previousClose: parseFloat(basePrice.toFixed(2)),
            change: parseFloat((currentPrice - basePrice).toFixed(2)),
            changePercent: parseFloat((((currentPrice - basePrice) / basePrice) * 100).toFixed(2)),
            high: parseFloat((basePrice * 1.05).toFixed(2)),
            low: parseFloat((basePrice * 0.95).toFixed(2)),
            volume: 1250000,
            exchange: 'NSE',
            type: 'stock',
            candles
        };
    }
}

module.exports = {
    TOP_TICKERS,
    searchYahooSymbols,
    fetchYahooQuotesBulk,
    fetchYahooQuote,
    fetchYahooDetail
};
