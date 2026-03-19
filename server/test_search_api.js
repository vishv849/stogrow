const axios = require('axios');

async function testSearch(query) {
    try {
        const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=10&newsCount=0&listsCount=0`;
        console.log(`Searching for "${query}" via ${url}...`);
        const res = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0'
            }
        });
        const stocks = (res.data.quotes || []).filter(q => q.quoteType === 'EQUITY' || q.quoteType === 'ETF' || q.quoteType === 'INDEX');
        console.log(`Results for "${query}":`, JSON.stringify(stocks, null, 2));
    } catch (err) {
        console.log(`Search failed for "${query}": ${err.message}`);
    }
}

async function run() {
    await testSearch('reliance');
    await testSearch('tcs');
    await testSearch('hdfc');
}

run();
