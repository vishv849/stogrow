
const { TOP_TICKERS } = require('./constants/tickers');
console.log('TOP_TICKERS count:', TOP_TICKERS ? TOP_TICKERS.length : 'undefined');
if (TOP_TICKERS) {
    console.log('First 5:', TOP_TICKERS.slice(0, 5));
}
