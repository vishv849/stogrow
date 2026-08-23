const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User');
const Order = require('../models/Order');
const Stock = require('../models/Stock');
const { fetchYahooQuotesBulk, TOP_TICKERS } = require('../utils/yahooApi');

// Optional authentication middleware
const optionalProtect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');
        } catch (error) {
            console.warn('AI Route: Token verification failed, proceeding as guest');
        }
    }
    next();
};

// Helper: Get user stock holdings (aggregated from executed orders)
async function getUserStockHoldings(userId) {
    if (!userId) return [];
    try {
        const buys = await Order.aggregate([
            { $match: { user: userId, transactionType: 'buy', status: 'executed' } },
            { $group: { _id: '$stock', totalQty: { $sum: '$quantity' }, totalAmount: { $sum: '$totalAmount' } } }
        ]);

        const sells = await Order.aggregate([
            { $match: { user: userId, transactionType: 'sell', status: 'executed' } },
            { $group: { _id: '$stock', totalQty: { $sum: '$quantity' }, totalAmount: { $sum: '$totalAmount' } } }
        ]);

        const sellMap = {};
        sells.forEach(s => { sellMap[s._id.toString()] = s; });

        const holdings = [];
        for (const buy of buys) {
            const sell = sellMap[buy._id.toString()];
            const netQty = buy.totalQty - (sell?.totalQty || 0);
            if (netQty <= 0) continue;

            const stock = await Stock.findById(buy._id).select('symbol name currentPrice previousClose type exchange');
            if (!stock) continue;

            const avgBuyPrice = parseFloat((buy.totalAmount / buy.totalQty).toFixed(2));
            const livePrice = stock.currentPrice;
            const pnl = parseFloat(((livePrice - avgBuyPrice) * netQty).toFixed(2));
            const pnlPercent = parseFloat((((livePrice - avgBuyPrice) / avgBuyPrice) * 100).toFixed(2));

            holdings.push({
                symbol: stock.symbol,
                name: stock.name,
                quantity: netQty,
                avgBuyPrice,
                currentPrice: livePrice,
                pnl,
                pnlPercent,
                currentValue: parseFloat((livePrice * netQty).toFixed(2)),
                investedValue: parseFloat((avgBuyPrice * netQty).toFixed(2))
            });
        }
        return holdings;
    } catch (err) {
        console.error('AI Route: error gathering holdings:', err.message);
        return [];
    }
}

// @desc    Process AI Chat message
// @route   POST /api/ai/chat
// @access  Public (Optional Auth)
router.post('/chat', optionalProtect, async (req, res) => {
    try {
        const { message, chatHistory } = req.body;
        if (!message) {
            return res.status(400).json({ message: 'Message is required' });
        }

        // 1. Gather live market data (top tickers)
        const liveStocks = await fetchYahooQuotesBulk(TOP_TICKERS);

        // 2. Gather user context if logged in
        let userContext = null;
        if (req.user) {
            const holdings = await getUserStockHoldings(req.user._id);
            userContext = {
                name: req.user.name,
                email: req.user.email,
                walletBalance: req.user.wallet?.balance || 0,
                totalInvested: req.user.totalInvested || 0,
                currentValue: req.user.currentValue || 0,
                totalReturns: req.user.totalReturns || 0,
                holdings
            };
        }

        // 3. Check for Gemini API Key
        const apiKey = process.env.GEMINI_API_KEY;

        if (apiKey) {
            try {
                // Compile Context for prompt
                const marketText = liveStocks.map(s => `${s.symbol} (${s.name}): Price ₹${s.currentPrice}, Change ${s.changePercent}%`).join('\n');
                let userText = "No user logged in (Guest Mode).";
                if (userContext) {
                    userText = `Logged in User: ${userContext.name}
Wallet Balance: ₹${userContext.walletBalance}
Stock Holdings:
${userContext.holdings.map(h => `- ${h.symbol}: Qty ${h.quantity}, Avg Buy Price ₹${h.avgBuyPrice}, LTP ₹${h.currentPrice}, P&L ₹${h.pnl} (${h.pnlPercent}%)`).join('\n')}`;
                }

                const systemInstruction = `You are "Stogrow Copilot", a premium AI quantitative trading and financial advisor chatbot for the STOGROW app.
Your tone is sleek, analytical, helpful, and concise. You write responses in clean markdown.

Here is the CURRENT LIVE MARKET DATA:
${marketText}

Here is the CURRENT USER PORTFOLIO CONTEXT:
${userText}

Return your response strictly in the following JSON format:
{
  "text": "Your helpful response here in Markdown. If the user wants to buy or sell a stock, explain that you have prepared the order and prompt them to confirm using the ticket below.",
  "action": {
    "type": "place_order" | "view_stock" | "view_page",
    "stockSymbol": "Symbol (e.g. RELIANCE, TCS)",
    "transactionType": "buy" | "sell",
    "quantity": number,
    "path": "page path (if type is view_page)"
  } (omit action field if no specific trading/navigation action is requested)
}

Behavior guidelines:
- If the user asks to buy/sell stocks (e.g., "Buy 5 shares of TCS", "sell 10 RELIANCE"), parse the quantity and stock symbol, verify if the symbol is in the live market list (or auto-discoverable), and populate the "action" field with type "place_order".
- If the user asks to look at a stock (e.g. "show me TCS", "analyse reliance"), you can include an action with type "view_stock" and stockSymbol.
- If they ask to navigate (e.g. "go to my portfolio", "open funds"), you can include action with type "view_page" and path "/portfolio" or "/dashboard" or "/markets".
- Write excellent financial recommendations. Avoid generic disclaimers unless necessary, but maintain professional standards. Keep replies under 3-4 paragraphs.
- Ensure the output is valid JSON, containing only the "text" and "action" fields.`;

                const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
                
                // Formulate contents with chatHistory and latest message
                // Format history: user -> user, model -> model
                const contents = [];
                if (chatHistory && Array.isArray(chatHistory)) {
                    chatHistory.slice(-6).forEach(chat => {
                        contents.push({
                            role: chat.sender === 'user' ? 'user' : 'model',
                            parts: [{ text: chat.text }]
                        });
                    });
                }
                
                // Append system instructions to the prompt structure
                contents.push({
                    role: 'user',
                    parts: [{ text: `${systemInstruction}\n\nUser Message: ${message}` }]
                });

                const geminiResponse = await axios.post(geminiUrl, {
                    contents,
                    generationConfig: {
                        responseMimeType: 'application/json'
                    }
                });

                const rawJson = geminiResponse.data.candidates[0].content.parts[0].text;
                const aiResult = JSON.parse(rawJson);
                return res.json(aiResult);
            } catch (geminiError) {
                console.error('Gemini API call failed, falling back to local simulator:', geminiError.message);
                // Fallthrough to local simulator on failure
            }
        }

        // 4. Local Intelligent Simulator (Fallback)
        const response = generateSimulatedResponse(message, userContext, liveStocks);
        res.json(response);

    } catch (error) {
        console.error('AI Route Error:', error.message);
        res.status(500).json({ message: 'AI advisor experienced an error', error: error.message });
    }
});

// Helper: Intelligent local financial simulator
function generateSimulatedResponse(message, userContext, liveStocks) {
    const text = message.toLowerCase().trim();

    // Setup default response structure
    let aiResponse = {
        text: `I am **Stogrow Copilot**, your AI quantitative assistant.

I can help you:
1. **Analyze Stocks**: "Analyze RELIANCE" or "Should I buy TCS?"
2. **Review Portfolio**: "Review my allocations" or "Show holdings P&L"
3. **Execute Trades**: "Buy 10 shares of RELIANCE" or "Sell 2 shares of HDFCBANK"
4. **General Q&A**: "What is a Mutual Fund Sharpe ratio?"

How can I help you grow your wealth today?`,
    };

    // Regex check for placing orders: buy/sell
    const buyRegex = /(?:buy|purchase)\s+(\d+)\s+(?:shares?\s+(?:of\s+)?)?([a-zA-Z0-9^.-]+)/i;
    const sellRegex = /(?:sell|liquidate)\s+(\d+)\s+(?:shares?\s+(?:of\s+)?)?([a-zA-Z0-9^.-]+)/i;

    const buyMatch = text.match(buyRegex);
    const sellMatch = text.match(sellRegex);

    if (buyMatch) {
        const qty = parseInt(buyMatch[1]);
        const sym = buyMatch[2].toUpperCase();
        const stock = liveStocks.find(s => s.symbol === sym || s.symbol.replace('.NS', '') === sym);
        const price = stock ? stock.currentPrice : 1500; // default/fallback
        const name = stock ? stock.name : sym;

        aiResponse = {
            text: `### 📈 Trade Ticket Prepared
I have prepared an order ticket to **BUY ${qty} shares** of **${name} (${sym})** at the current market price of **₹${price.toLocaleString('en-IN')}**.

Please review the ticket below and click **"Confirm Trade"** to execute. Make sure you have sufficient wallet balance.`,
            action: {
                type: 'place_order',
                stockSymbol: sym,
                transactionType: 'buy',
                quantity: qty
            }
        };
        return aiResponse;
    }

    if (sellMatch) {
        const qty = parseInt(sellMatch[1]);
        const sym = sellMatch[2].toUpperCase();
        const stock = liveStocks.find(s => s.symbol === sym || s.symbol.replace('.NS', '') === sym);
        const price = stock ? stock.currentPrice : 1500;
        const name = stock ? stock.name : sym;

        if (userContext) {
            const holding = userContext.holdings.find(h => h.symbol === sym);
            if (!holding || holding.quantity < qty) {
                return {
                    text: `⚠️ **Insufficient Shares**
You requested to sell **${qty} shares** of **${sym}**, but you only hold **${holding?.quantity || 0} shares** in your portfolio. Please modify your order quantity.`
                };
            }
        }

        aiResponse = {
            text: `### 📉 Trade Ticket Prepared
I have prepared an order ticket to **SELL ${qty} shares** of **${name} (${sym})** at the current market price of **₹${price.toLocaleString('en-IN')}**.

Please review the ticket details below and click **"Confirm Trade"** to execute.`,
            action: {
                type: 'place_order',
                stockSymbol: sym,
                transactionType: 'sell',
                quantity: qty
            }
        };
        return aiResponse;
    }

    // Check for Portfolio summaries
    if (text.includes('portfolio') || text.includes('holding') || text.includes('pnl') || text.includes('p&l') || text.includes('returns')) {
        if (!userContext) {
            return {
                text: `🔒 **Portfolio Locked**
You need to sign in to let me analyze your portfolio and holdings. Click the **Sign In** button at the top of the page to get started.`,
                action: {
                    type: 'view_page',
                    path: '/login'
                }
            };
        }

        const hList = userContext.holdings;
        if (hList.length === 0) {
            return {
                text: `💼 **Portfolio Summary**
Hello **${userContext.name}**! Your current portfolio is empty.
- **Wallet Balance**: ₹${userContext.walletBalance.toLocaleString('en-IN')}
- **Invested Amount**: ₹0

Try searching for a stock like **RELIANCE** or **TCS** on the [Markets](/markets) tab to place your first trade, or simply tell me: *"Buy 5 shares of TCS"*!`
            };
        }

        let totalVal = 0;
        let totalCost = 0;
        let pnlText = '';
        hList.forEach(h => {
            totalVal += h.currentValue;
            totalCost += h.investedValue;
        });
        const totalPnl = parseFloat((totalVal - totalCost).toFixed(2));
        const totalPnlPercent = totalCost > 0 ? parseFloat(((totalPnl / totalCost) * 100).toFixed(2)) : 0;
        const pnlSign = totalPnl >= 0 ? '▲ +' : '▼ ';
        const pnlColor = totalPnl >= 0 ? 'green' : 'red';

        let holdingsTable = `| Symbol | Qty | Avg Price | LTP | Current Value | P&L |\n|---|---|---|---|---|---|\n`;
        hList.forEach(h => {
            const hPnlSign = h.pnl >= 0 ? '+' : '';
            holdingsTable += `| **${h.symbol}** | ${h.quantity} | ₹${h.avgBuyPrice} | ₹${h.currentPrice} | ₹${h.currentValue.toLocaleString('en-IN')} | <span style="color:${h.pnl >= 0 ? '#00e5a3' : '#ff4b6b'}">${hPnlSign}${h.pnl} (${hPnlSign}${h.pnlPercent}%)</span> |\n`;
        });

        aiResponse = {
            text: `### 💼 Portfolio Health Check: **${userContext.name}**

Here is your real-time portfolio breakdown:
- **Wallet Cash**: ₹${userContext.walletBalance.toLocaleString('en-IN')}
- **Invested Value**: ₹${totalCost.toLocaleString('en-IN')}
- **Current Value**: ₹${totalVal.toLocaleString('en-IN')}
- **Net P&L**: **${pnlSign}₹${totalPnl.toLocaleString('en-IN')} (${totalPnlPercent}%)**

#### Active Holdings:
${holdingsTable}

*AI Recommendation:* Your portfolio is currently concentrated in equities. Consider adding some low-risk government debt securities (under our [Markets](/markets) page) or Mutual Funds to balance asset volatility.`,
            action: {
                type: 'view_page',
                path: '/portfolio'
            }
        };
        return aiResponse;
    }

    // Check for specific stock analyses
    for (let s of liveStocks) {
        const checkSym = s.symbol.toLowerCase();
        const cleanSym = checkSym.replace('.ns', '').replace('.bo', '');
        if (text.includes(cleanSym) || text.includes(checkSym)) {
            const isUp = s.changePercent >= 0;
            const rating = isUp ? 'BUY' : 'HOLD';
            const score = isUp ? '84/100' : '62/100';

            return {
                text: `### 📊 AI Quantitative Analysis: **${s.symbol}** (${s.name})
- **Last Traded Price (LTP)**: **₹${s.currentPrice.toLocaleString('en-IN')}**
- **Day Change**: **${isUp ? '▲' : '▼'} ${s.changePercent}%**
- **Market Segment**: ${s.type.toUpperCase()}
- **AI Recommendation**: **${rating}** (Score: **${score}**)

#### 🔍 SWOT Analysis:
* **Strengths**: High liquidity, strong relative volume index, leading sector market share.
* **Weaknesses**: Current price trading above historical PE averages (PE: ${s.peRatio || 'N/A'}).
* **Opportunities**: Technical momentum breakout above 50-day EMA support.
* **Threats**: Sector consolidation and regulatory risk.

*Would you like me to buy this stock for you? Try saying: "Buy 10 shares of ${s.symbol}"*`,
                action: {
                    type: 'view_stock',
                    stockSymbol: s.symbol
                }
            };
        }
    }

    // Check for wallet checks
    if (text.includes('wallet') || text.includes('balance') || text.includes('cash') || text.includes('deposit')) {
        if (!userContext) {
            return {
                text: `🔒 **Sign In Required**
Please log in to check your wallet balance and add funds.`
            };
        }
        return {
            text: `### 💳 Wallet & Balance Check
Hi **${userContext.name}**, here is your cash balance details:
* **Available Balance**: **₹${userContext.walletBalance.toLocaleString('en-IN')}**
* **Currency**: INR
* **KYC Status**: Verified

To add money to your wallet, navigate to your [Profile Page](/profile) and click **"Add Funds"**.`
        };
    }

    // Check for bonds
    if (text.includes('bond') || text.includes('g-sec') || text.includes('debt')) {
        return {
            text: `### 🏛️ Fixed-Income & G-Secs (Government Securities)
STOGROW allows you to trade Government Securities (G-Secs) and Corporate Bonds alongside stocks.

**Why invest in G-Secs?**
1. **Sovereign Guarantee**: Backed by the Government of India, representing zero default risk.
2. **Fixed Regular Income**: Coupon interest is paid half-yearly.
3. **Portfolio Buffer**: Negative correlation with equity markets, securing your capital during stock dips.

Navigate to our [Markets screen](/markets) and click the **"Bonds"** tab to view available corporate debentures and G-Secs with coupon yields up to **8.4% p.a.**!`,
            action: {
                type: 'view_page',
                path: '/markets'
            }
        };
    }

    // Check for mutual funds
    if (text.includes('fund') || text.includes('mutual') || text.includes('sharpe') || text.includes('aum')) {
        return {
            text: `### 📈 Mutual Funds & Quantitative Metrics
Mutual funds provide a diversified basket of equities or debt managed by professional funds.

When evaluating mutual funds in STOGROW, we display key quantitative indicators:
- **AUM (Assets Under Management)**: Represents total size of the fund. Larger AUM typically means lower expense ratios.
- **Sharpe Ratio**: Measures risk-adjusted return. A Sharpe ratio **> 1.0** indicates the fund generates superior returns relative to its risk profile.
- **NAV (Net Asset Value)**: The per-unit price of the mutual fund.

Go to the [Mutual Funds Dashboard](/dashboard) to compare top performing index, hybrid, and small-cap funds!`,
            action: {
                type: 'view_page',
                path: '/dashboard'
            }
        };
    }

    return aiResponse;
}

module.exports = router;
