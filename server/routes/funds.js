const express = require('express');
const router = express.Router();
const Fund = require('../models/Fund');

// ─── In-memory fund data (fallback when MongoDB is unavailable) ───
const SEED_FUNDS = [
    { _id: 'fund-sbi', name: "SBI Multi Allocation Fund", fund_manager: "R. Srinivasan", description: "Flexible investment strategy allocating assets across Equity, Debt, and Gold.", aum: 14500, nav: 124.5, risk_category: "Very High", expense_ratio: 1.65, pe_ratio: 24.5, sharpe_ratio: 0.85, asset_allocation: [{ category: "Equity", percentage: 55, color: "#10b981" }, { category: "Debt", percentage: 25, color: "#3b82f6" }, { category: "Gold", percentage: 20, color: "#eab308" }], top_holdings: [{ name: "Reliance Industries", ticker: "RELIANCE", sector: "Energy", allocation_percentage: 5.5, returns_1y: 12.4, risk_level: "High" }, { name: "HDFC Bank", ticker: "HDFCBANK", sector: "Banking", allocation_percentage: 4.8, returns_1y: 8.2, risk_level: "Moderate" }], historical_nav: [{ date: "2023-01-01", value: 100 }, { date: "2023-06-01", value: 110 }, { date: "2023-12-01", value: 124.5 }] },
    { _id: 'fund-axis', name: "Axis Triple Advantage Fund", fund_manager: "Shreyash Devalkar", description: "Hybrid scheme investing in equity, debt, and gold for diversification.", aum: 8200, nav: 85.2, risk_category: "High", expense_ratio: 1.80, pe_ratio: 28.1, sharpe_ratio: 0.72, asset_allocation: [{ category: "Equity", percentage: 65, color: "#10b981" }, { category: "Debt", percentage: 20, color: "#3b82f6" }, { category: "Gold", percentage: 15, color: "#eab308" }], top_holdings: [{ name: "Infosys", ticker: "INFY", sector: "Technology", allocation_percentage: 6.2, returns_1y: 9.5, risk_level: "High" }], historical_nav: [{ date: "2023-01-01", value: 70 }, { date: "2023-06-01", value: 78 }, { date: "2023-12-01", value: 85.2 }] },
    { _id: 'fund-icici', name: "ICICI Prudential Multi-Asset Fund", fund_manager: "Sankaran Naren", description: "Invests in Equity, Debt, Commodities, REITs based on market valuations.", aum: 22000, nav: 540.8, risk_category: "Very High", expense_ratio: 1.55, pe_ratio: 18.4, sharpe_ratio: 1.10, asset_allocation: [{ category: "Equity", percentage: 70, color: "#10b981" }, { category: "Debt", percentage: 15, color: "#3b82f6" }, { category: "Commodities", percentage: 10, color: "#eab308" }, { category: "REITs", percentage: 5, color: "#ec4899" }], top_holdings: [{ name: "NTPC", ticker: "NTPC", sector: "Utilities", allocation_percentage: 4.8, returns_1y: 22.4, risk_level: "Moderate" }], historical_nav: [{ date: "2023-01-01", value: 450 }, { date: "2023-06-01", value: 490 }, { date: "2023-12-01", value: 540.8 }] },
    { _id: 'fund-hdfc', name: "HDFC Multi-Asset Fund", fund_manager: "Anil Bamboli", description: "Diversified portfolio of Equity, Debt, and Gold instruments.", aum: 18500, nav: 65.4, risk_category: "Very High", expense_ratio: 1.70, pe_ratio: 22.1, sharpe_ratio: 0.95, asset_allocation: [{ category: "Equity", percentage: 65, color: "#10b981" }, { category: "Debt", percentage: 25, color: "#3b82f6" }, { category: "Gold", percentage: 10, color: "#eab308" }], top_holdings: [{ name: "HDFC Bank", ticker: "HDFCBANK", sector: "Banking", allocation_percentage: 7.2, returns_1y: 8.2, risk_level: "Moderate" }], historical_nav: [{ date: "2023-01-01", value: 52 }, { date: "2023-06-01", value: 58 }, { date: "2023-12-01", value: 65.4 }] },
    { _id: 'fund-quant', name: "Quant Multi Asset Fund", fund_manager: "Sandeep Tandon", description: "Dynamically managed with agile allocation across asset classes.", aum: 5600, nav: 112.3, risk_category: "Very High", expense_ratio: 1.95, pe_ratio: 26.8, sharpe_ratio: 1.25, asset_allocation: [{ category: "Equity", percentage: 75, color: "#10b981" }, { category: "Debt", percentage: 10, color: "#3b82f6" }, { category: "Gold", percentage: 10, color: "#eab308" }, { category: "Cash", percentage: 5, color: "#9ca3af" }], top_holdings: [{ name: "Adani Power", ticker: "ADANIPOWER", sector: "Utilities", allocation_percentage: 8.5, returns_1y: 45.2, risk_level: "Very High" }], historical_nav: [{ date: "2023-01-01", value: 85 }, { date: "2023-06-01", value: 98 }, { date: "2023-12-01", value: 112.3 }] },
    { _id: 'fund-nippon', name: "Nippon India Multi Asset Fund", fund_manager: "Ashutosh Bhargava", description: "Long term wealth creation via Equity, Debt, Gold and Commodities.", aum: 9800, nav: 19.8, risk_category: "High", expense_ratio: 1.45, pe_ratio: 21.0, sharpe_ratio: 0.88, asset_allocation: [{ category: "Equity", percentage: 50, color: "#10b981" }, { category: "Debt", percentage: 20, color: "#3b82f6" }, { category: "Gold", percentage: 20, color: "#eab308" }, { category: "Intl Equity", percentage: 10, color: "#a855f7" }], top_holdings: [{ name: "L&T", ticker: "LT", sector: "Construction", allocation_percentage: 4.5, returns_1y: 28.4, risk_level: "High" }], historical_nav: [{ date: "2023-01-01", value: 15 }, { date: "2023-06-01", value: 17.2 }, { date: "2023-12-01", value: 19.8 }] },
    { _id: 'fund-tata', name: "Tata Multi Asset Opportunities Fund", fund_manager: "Rahul Singh", description: "Equity, Debt and Commodity Derivatives for income and capital appreciation.", aum: 6200, nav: 35.6, risk_category: "Very High", expense_ratio: 1.60, pe_ratio: 23.4, sharpe_ratio: 0.82, asset_allocation: [{ category: "Equity", percentage: 65, color: "#10b981" }, { category: "Debt", percentage: 15, color: "#3b82f6" }, { category: "Commodities", percentage: 20, color: "#eab308" }], top_holdings: [{ name: "Tata Motors", ticker: "TATAMOTORS", sector: "Auto", allocation_percentage: 5.2, returns_1y: 35.6, risk_level: "High" }], historical_nav: [{ date: "2023-01-01", value: 28 }, { date: "2023-06-01", value: 31.5 }, { date: "2023-12-01", value: 35.6 }] },
    { _id: 'fund-kotak', name: "Kotak Multi Asset Allocator Fund", fund_manager: "Devender Singhal", description: "Primary investment in Equity & Debt mutual fund schemes and ETFs.", aum: 11500, nav: 42.1, risk_category: "High", expense_ratio: 0.65, pe_ratio: 20.5, sharpe_ratio: 0.78, asset_allocation: [{ category: "Equity", percentage: 40, color: "#10b981" }, { category: "Debt", percentage: 40, color: "#3b82f6" }, { category: "Gold", percentage: 15, color: "#eab308" }, { category: "REITs", percentage: 5, color: "#ec4899" }], top_holdings: [{ name: "Kotak Flexicap Fund", ticker: "MFUNIT", sector: "Mutual Fund", allocation_percentage: 20.0, returns_1y: 16.5, risk_level: "High" }], historical_nav: [{ date: "2023-01-01", value: 36 }, { date: "2023-06-01", value: 39 }, { date: "2023-12-01", value: 42.1 }] },
    { _id: 'fund-uti', name: "UTI Multi Asset Fund", fund_manager: "Vetri Subramaniam", description: "Invests across Equity, Debt, Gold and International Equity.", aum: 7800, nav: 28.4, risk_category: "High", expense_ratio: 1.58, pe_ratio: 19.8, sharpe_ratio: 0.91, asset_allocation: [{ category: "Equity", percentage: 60, color: "#10b981" }, { category: "Debt", percentage: 25, color: "#3b82f6" }, { category: "Gold", percentage: 10, color: "#eab308" }, { category: "Intl Equity", percentage: 5, color: "#a855f7" }], top_holdings: [{ name: "ITC Ltd", ticker: "ITC", sector: "FMCG", allocation_percentage: 5.8, returns_1y: 18.5, risk_level: "Moderate" }], historical_nav: [{ date: "2023-01-01", value: 22 }, { date: "2023-06-01", value: 25.5 }, { date: "2023-12-01", value: 28.4 }] },
    { _id: 'fund-edel', name: "Edelweiss Multi-Asset Allocation Fund", fund_manager: "Bhavesh Jain", description: "Dynamic allocation with value investing across multiple asset classes.", aum: 4500, nav: 16.7, risk_category: "Very High", expense_ratio: 1.85, pe_ratio: 25.6, sharpe_ratio: 1.05, asset_allocation: [{ category: "Equity", percentage: 70, color: "#10b981" }, { category: "Debt", percentage: 15, color: "#3b82f6" }, { category: "Gold", percentage: 12, color: "#eab308" }, { category: "Cash", percentage: 3, color: "#9ca3af" }], top_holdings: [{ name: "Bajaj Finance", ticker: "BAJFINANCE", sector: "NBFC", allocation_percentage: 6.8, returns_1y: 24.5, risk_level: "High" }], historical_nav: [{ date: "2023-01-01", value: 12.5 }, { date: "2023-06-01", value: 14.8 }, { date: "2023-12-01", value: 16.7 }] },
    { _id: 'fund-dsp', name: "DSP Multi Asset Fund", fund_manager: "Anil Ghelani", description: "Balanced approach with strategic allocation to Equity, Fixed Income, and Alternatives.", aum: 13200, nav: 52.9, risk_category: "High", expense_ratio: 1.52, pe_ratio: 21.7, sharpe_ratio: 0.87, asset_allocation: [{ category: "Equity", percentage: 55, color: "#10b981" }, { category: "Debt", percentage: 30, color: "#3b82f6" }, { category: "Gold", percentage: 12, color: "#eab308" }, { category: "REITs", percentage: 3, color: "#ec4899" }], top_holdings: [{ name: "Kotak Mahindra Bank", ticker: "KOTAKBANK", sector: "Banking", allocation_percentage: 4.9, returns_1y: 13.2, risk_level: "Moderate" }], historical_nav: [{ date: "2023-01-01", value: 44 }, { date: "2023-06-01", value: 48.2 }, { date: "2023-12-01", value: 52.9 }] },
    { _id: 'fund-absl', name: "Aditya Birla SL Multi-Asset Allocation Fund", fund_manager: "Mahesh Patil", description: "Tactical asset allocation with focus on capital preservation and growth.", aum: 10500, nav: 38.2, risk_category: "High", expense_ratio: 1.68, pe_ratio: 22.9, sharpe_ratio: 0.84, asset_allocation: [{ category: "Equity", percentage: 50, color: "#10b981" }, { category: "Debt", percentage: 35, color: "#3b82f6" }, { category: "Gold", percentage: 15, color: "#eab308" }], top_holdings: [{ name: "SBI", ticker: "SBIN", sector: "Banking", allocation_percentage: 5.5, returns_1y: 15.8, risk_level: "Moderate" }], historical_nav: [{ date: "2023-01-01", value: 32 }, { date: "2023-06-01", value: 35.5 }, { date: "2023-12-01", value: 38.2 }] },
    { _id: 'fund-franklin', name: "Franklin India Multi-Asset Solution Fund", fund_manager: "R. Janakiraman", description: "Global diversified approach with investments in Indian and International markets.", aum: 6900, nav: 24.6, risk_category: "Very High", expense_ratio: 1.75, pe_ratio: 27.3, sharpe_ratio: 1.12, asset_allocation: [{ category: "Equity", percentage: 65, color: "#10b981" }, { category: "Debt", percentage: 20, color: "#3b82f6" }, { category: "Intl Equity", percentage: 10, color: "#a855f7" }, { category: "Gold", percentage: 5, color: "#eab308" }], top_holdings: [{ name: "Larsen & Toubro", ticker: "LT", sector: "Construction", allocation_percentage: 5.2, returns_1y: 28.4, risk_level: "High" }], historical_nav: [{ date: "2023-01-01", value: 18 }, { date: "2023-06-01", value: 21.5 }, { date: "2023-12-01", value: 24.6 }] },
    { _id: 'fund-mirae', name: "Mirae Asset Aggressive Hybrid Fund", fund_manager: "Neelesh Surana", description: "Aggressive allocation strategy with higher equity exposure for long-term wealth creation.", aum: 15800, nav: 68.5, risk_category: "Very High", expense_ratio: 1.62, pe_ratio: 29.4, sharpe_ratio: 1.18, asset_allocation: [{ category: "Equity", percentage: 80, color: "#10b981" }, { category: "Debt", percentage: 15, color: "#3b82f6" }, { category: "Cash", percentage: 5, color: "#9ca3af" }], top_holdings: [{ name: "HDFC Bank", ticker: "HDFCBANK", sector: "Banking", allocation_percentage: 8.2, returns_1y: 8.2, risk_level: "Moderate" }], historical_nav: [{ date: "2023-01-01", value: 52 }, { date: "2023-06-01", value: 60.5 }, { date: "2023-12-01", value: 68.5 }] },
    { _id: 'fund-invesco', name: "Invesco India Multi-Asset Fund", fund_manager: "Taher Badshah", description: "Conservative multi-asset approach with focus on stable returns and lower volatility.", aum: 5200, nav: 31.8, risk_category: "Moderate", expense_ratio: 1.48, pe_ratio: 18.2, sharpe_ratio: 0.76, asset_allocation: [{ category: "Equity", percentage: 45, color: "#10b981" }, { category: "Debt", percentage: 40, color: "#3b82f6" }, { category: "Gold", percentage: 10, color: "#eab308" }, { category: "Cash", percentage: 5, color: "#9ca3af" }], top_holdings: [{ name: "Nestle India", ticker: "NESTLEIND", sector: "FMCG", allocation_percentage: 4.2, returns_1y: 14.8, risk_level: "Low" }], historical_nav: [{ date: "2023-01-01", value: 27.5 }, { date: "2023-06-01", value: 29.8 }, { date: "2023-12-01", value: 31.8 }] },
    { _id: 'fund-hdfc-bond', name: "HDFC Corporate Bond Fund", fund_manager: "Anupam Joshi", description: "Invests predominantly in AA+ and above rated corporate bonds.", aum: 28000, nav: 29.5, risk_category: "Low", expense_ratio: 0.60, pe_ratio: 0, sharpe_ratio: 1.1, asset_allocation: [{ category: "Debt", percentage: 95, color: "#3b82f6" }, { category: "Cash", percentage: 5, color: "#9ca3af" }], top_holdings: [{ name: "REC Ltd Bond", ticker: "RECLTD", sector: "Financials", allocation_percentage: 8.5, returns_1y: 7.2, risk_level: "Low" }], historical_nav: [{ date: "2023-01-01", value: 27 }, { date: "2023-06-01", value: 28.2 }, { date: "2023-12-01", value: 29.5 }] },
    { _id: 'fund-sbi-gilt', name: "SBI Magnum Gilt Fund", fund_manager: "Dinesh Ahuja", description: "Invests in government securities across maturities.", aum: 9500, nav: 62.4, risk_category: "Low", expense_ratio: 0.95, pe_ratio: 0, sharpe_ratio: 1.2, asset_allocation: [{ category: "Debt", percentage: 98, color: "#3b82f6" }, { category: "Cash", percentage: 2, color: "#9ca3af" }], top_holdings: [{ name: "GOI Sec 2032", ticker: "GOI2032", sector: "Government", allocation_percentage: 25.0, returns_1y: 7.5, risk_level: "Low" }], historical_nav: [{ date: "2023-01-01", value: 58 }, { date: "2023-06-01", value: 60.1 }, { date: "2023-12-01", value: 62.4 }] },
    { _id: 'fund-nippon-etf', name: "Nippon India ETF Nifty 50 BeES", fund_manager: "Aman Lamba", description: "Replicates the composition of the Nifty 50 Index.", aum: 32000, nav: 255.8, risk_category: "Very High", expense_ratio: 0.05, pe_ratio: 22.5, sharpe_ratio: 0.95, asset_allocation: [{ category: "Equity", percentage: 100, color: "#10b981" }], top_holdings: [{ name: "HDFC Bank", ticker: "HDFCBANK", sector: "Banking", allocation_percentage: 11.2, returns_1y: 8.2, risk_level: "Moderate" }], historical_nav: [{ date: "2023-01-01", value: 210 }, { date: "2023-06-01", value: 235 }, { date: "2023-12-01", value: 255.8 }] },
    { _id: 'fund-sbi-smallcap', name: "SBI Small Cap Fund", fund_manager: "R. Srinivasan", description: "Aggressive growth potential by investing in high-growth small-sized companies.", aum: 25000, nav: 156.4, risk_category: "Very High", expense_ratio: 0.68, pe_ratio: 28.5, sharpe_ratio: 1.35, asset_allocation: [{ category: "Equity", percentage: 95, color: "#10b981" }, { category: "Cash", percentage: 5, color: "#9ca3af" }], top_holdings: [{ name: "Blue Star", ticker: "BLUESTARCO", sector: "Consumer Durables", allocation_percentage: 4.2, returns_1y: 35.4, risk_level: "High" }], historical_nav: [{ date: "2023-01-01", value: 120 }, { date: "2023-06-01", value: 135 }, { date: "2023-12-01", value: 156.4 }] },
    { _id: 'fund-axis-midcap', name: "Axis Midcap Fund", fund_manager: "Shreyash Devalkar", description: "Focuses on quality mid-sized companies with strong growth prospects.", aum: 22000, nav: 88.5, risk_category: "Very High", expense_ratio: 0.55, pe_ratio: 32.1, sharpe_ratio: 1.15, asset_allocation: [{ category: "Equity", percentage: 98, color: "#10b981" }, { category: "Cash", percentage: 2, color: "#9ca3af" }], top_holdings: [{ name: "Cholamandalam", ticker: "CHOLAFIN", sector: "Finance", allocation_percentage: 5.5, returns_1y: 28.2, risk_level: "High" }], historical_nav: [{ date: "2023-01-01", value: 72 }, { date: "2023-06-01", value: 80 }, { date: "2023-12-01", value: 88.5 }] },
    { _id: 'fund-icici-nasdaq', name: "ICICI Prudential Nasdaq 100 Index Fund", fund_manager: "Priyanka Khandelwal", description: "Provides exposure to the top 100 non-financial companies listed on Nasdaq.", aum: 3500, nav: 18.2, risk_category: "Very High", expense_ratio: 0.50, pe_ratio: 35.0, sharpe_ratio: 1.45, asset_allocation: [{ category: "Intl Equity", percentage: 100, color: "#a855f7" }], top_holdings: [{ name: "Apple Inc", ticker: "AAPL", sector: "Technology", allocation_percentage: 12.5, returns_1y: 42.1, risk_level: "High" }], historical_nav: [{ date: "2023-01-01", value: 12 }, { date: "2023-06-01", value: 15.5 }, { date: "2023-12-01", value: 18.2 }] },
    { _id: 'fund-hdfc-nifty', name: "HDFC Nifty 50 Index Fund", fund_manager: "Nirman Morakhia", description: "Passive fund tracking the Nifty 50 Index with low tracking error.", aum: 12500, nav: 185.6, risk_category: "Very High", expense_ratio: 0.20, pe_ratio: 22.5, sharpe_ratio: 0.98, asset_allocation: [{ category: "Equity", percentage: 100, color: "#10b981" }], top_holdings: [{ name: "Reliance Industries", ticker: "RELIANCE", sector: "Energy", allocation_percentage: 9.2, returns_1y: 12.4, risk_level: "High" }], historical_nav: [{ date: "2023-01-01", value: 160 }, { date: "2023-06-01", value: 172 }, { date: "2023-12-01", value: 185.6 }] },
];

// @desc    Get all funds
// @route   GET /api/funds
// @access  Public
router.get('/', async (req, res) => {
    try {
        let funds;
        try {
            funds = await Fund.find({});
            if (!funds || funds.length === 0) funds = null;
        } catch (dbErr) {
            funds = null;
        }
        res.json(funds || SEED_FUNDS);
    } catch (error) {
        res.json(SEED_FUNDS);
    }
});

// @desc    Get single fund by ID
// @route   GET /api/funds/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        let fund;
        try {
            fund = await Fund.findById(req.params.id);
        } catch (dbErr) {
            fund = null;
        }
        if (!fund) {
            // Try in-memory fallback by _id string
            fund = SEED_FUNDS.find(f => f._id === req.params.id);
        }
        if (fund) {
            res.json(fund);
        } else {
            res.status(404).json({ message: 'Fund not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});



// @desc    Seed database with sample data
// @route   POST /api/funds/seed
// @access  Public (for demo purpose)
router.post('/seed', async (req, res) => {
    try {
        await Fund.deleteMany({});

        const seedData = [
            {
                name: "SBI Multi Allocation Fund",
                fund_manager: "R. Srinivasan",
                description: "This fund follows a flexible investment strategy by allocating assets across Equity, Debt, and Gold to provide long-term capital appreciation.",
                aum: 14500, // Crores
                nav: 124.5,
                risk_category: "Very High",
                expense_ratio: 1.65,
                pe_ratio: 24.5,
                sharpe_ratio: 0.85,
                asset_allocation: [
                    { category: "Equity", percentage: 55, color: "#10b981" },
                    { category: "Debt", percentage: 25, color: "#3b82f6" },
                    { category: "Gold", percentage: 20, color: "#eab308" }
                ],
                top_holdings: [
                    { name: "Reliance Industries", ticker: "RELIANCE", sector: "Energy", allocation_percentage: 5.5, returns_1y: 12.4, risk_level: "High" },
                    { name: "HDFC Bank", ticker: "HDFCBANK", sector: "Banking", allocation_percentage: 4.8, returns_1y: 8.2, risk_level: "Moderate" },
                    { name: "Gold ETF", ticker: "GOLDETF", sector: "Commodities", allocation_percentage: 18.0, returns_1y: 15.6, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 100 },
                    { date: new Date("2023-06-01"), value: 110 },
                    { date: new Date("2023-12-01"), value: 124.5 }
                ]
            },
            {
                name: "Axis Triple Advantage Fund",
                fund_manager: "Shreyash Devalkar",
                description: "A hybrid scheme that invests in equity, debt, and gold, providing diversification and potentially lower volatility.",
                aum: 8200,
                nav: 85.2,
                risk_category: "High",
                expense_ratio: 1.80,
                pe_ratio: 28.1,
                sharpe_ratio: 0.72,
                asset_allocation: [
                    { category: "Equity", percentage: 65, color: "#10b981" },
                    { category: "Debt", percentage: 20, color: "#3b82f6" },
                    { category: "Gold", percentage: 15, color: "#eab308" }
                ],
                top_holdings: [
                    { name: "Infosys", ticker: "INFY", sector: "Technology", allocation_percentage: 6.2, returns_1y: 9.5, risk_level: "High" },
                    { name: "ICICI Bank", ticker: "ICICIBANK", sector: "Banking", allocation_percentage: 5.0, returns_1y: 14.2, risk_level: "Moderate" },
                    { name: "GOI Bond 2030", ticker: "GOI2030", sector: "Government", allocation_percentage: 12.0, returns_1y: 7.1, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 70 },
                    { date: new Date("2023-06-01"), value: 78 },
                    { date: new Date("2023-12-01"), value: 85.2 }
                ]
            },
            {
                name: "ICICI Prudential Multi-Asset Fund",
                fund_manager: "Sankaran Naren",
                description: "Invests in Equity, Debt, Commodities, REITs, etc. based on market valuations.",
                aum: 22000,
                nav: 540.8,
                risk_category: "Very High",
                expense_ratio: 1.55,
                pe_ratio: 18.4,
                sharpe_ratio: 1.10,
                asset_allocation: [
                    { category: "Equity", percentage: 70, color: "#10b981" },
                    { category: "Debt", percentage: 15, color: "#3b82f6" },
                    { category: "Commodities", percentage: 10, color: "#eab308" },
                    { category: "REITs", percentage: 5, color: "#ec4899" }
                ],
                top_holdings: [
                    { name: "NTPC", ticker: "NTPC", sector: "Utilities", allocation_percentage: 4.8, returns_1y: 22.4, risk_level: "Moderate" },
                    { name: "Bharti Airtel", ticker: "BHARTIARTL", sector: "Telecom", allocation_percentage: 4.1, returns_1y: 19.8, risk_level: "High" },
                    { name: "Silver ETF", ticker: "SILVERETF", sector: "Commodities", allocation_percentage: 8.0, returns_1y: 12.2, risk_level: "High" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 450 },
                    { date: new Date("2023-06-01"), value: 490 },
                    { date: new Date("2023-12-01"), value: 540.8 }
                ]
            },
            {
                name: "HDFC Multi-Asset Fund",
                fund_manager: "Anil Bamboli",
                description: "Aims to generate returns by investing in a diversified portfolio of Equity, Debt, and Gold related instruments.",
                aum: 18500,
                nav: 65.4,
                risk_category: "Very High",
                expense_ratio: 1.70,
                pe_ratio: 22.1,
                sharpe_ratio: 0.95,
                asset_allocation: [
                    { category: "Equity", percentage: 65, color: "#10b981" },
                    { category: "Debt", percentage: 25, color: "#3b82f6" },
                    { category: "Gold", percentage: 10, color: "#eab308" }
                ],
                top_holdings: [
                    { name: "HDFC Bank", ticker: "HDFCBANK", sector: "Banking", allocation_percentage: 7.2, returns_1y: 8.2, risk_level: "Moderate" },
                    { name: "Reliance Industries", ticker: "RELIANCE", sector: "Energy", allocation_percentage: 5.1, returns_1y: 12.4, risk_level: "High" },
                    { name: "Sovereign Gold Bond", ticker: "SGB", sector: "Commodities", allocation_percentage: 9.5, returns_1y: 11.0, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 52 },
                    { date: new Date("2023-06-01"), value: 58 },
                    { date: new Date("2023-12-01"), value: 65.4 }
                ]
            },
            {
                name: "Quant Multi Asset Fund",
                fund_manager: "Sandeep Tandon",
                description: "Dynamically managed fund with an agile allocation strategy across asset classes.",
                aum: 5600,
                nav: 112.3,
                risk_category: "Very High",
                expense_ratio: 1.95,
                pe_ratio: 26.8,
                sharpe_ratio: 1.25,
                asset_allocation: [
                    { category: "Equity", percentage: 75, color: "#10b981" },
                    { category: "Debt", percentage: 10, color: "#3b82f6" },
                    { category: "Gold", percentage: 10, color: "#eab308" },
                    { category: "Cash", percentage: 5, color: "#9ca3af" }
                ],
                top_holdings: [
                    { name: "Adani Power", ticker: "ADANIPOWER", sector: "Utilities", allocation_percentage: 8.5, returns_1y: 45.2, risk_level: "Very High" },
                    { name: "Jio Financial", ticker: "JIOFIN", sector: "Financials", allocation_percentage: 6.2, returns_1y: 18.5, risk_level: "High" },
                    { name: "Gold BeES", ticker: "GOLDBEES", sector: "Commodities", allocation_percentage: 9.8, returns_1y: 14.5, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 85 },
                    { date: new Date("2023-06-01"), value: 98 },
                    { date: new Date("2023-12-01"), value: 112.3 }
                ]
            },
            {
                name: "Nippon India Multi Asset Fund",
                fund_manager: "Ashutosh Bhargava",
                description: "Seeks to provide long term wealth creation by investing in Equity, Debt, Gold and Commodities.",
                aum: 9800,
                nav: 19.8,
                risk_category: "High",
                expense_ratio: 1.45,
                pe_ratio: 21.0,
                sharpe_ratio: 0.88,
                asset_allocation: [
                    { category: "Equity", percentage: 50, color: "#10b981" },
                    { category: "Debt", percentage: 20, color: "#3b82f6" },
                    { category: "Gold", percentage: 20, color: "#eab308" },
                    { category: "Intl Equity", percentage: 10, color: "#a855f7" }
                ],
                top_holdings: [
                    { name: "L&T", ticker: "LT", sector: "Construction", allocation_percentage: 4.5, returns_1y: 28.4, risk_level: "High" },
                    { name: "Axis Bank", ticker: "AXISBANK", sector: "Banking", allocation_percentage: 3.8, returns_1y: 11.2, risk_level: "Moderate" },
                    { name: "Silver ETF", ticker: "SILVERETF", sector: "Commodities", allocation_percentage: 15.0, returns_1y: 12.2, risk_level: "High" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 15 },
                    { date: new Date("2023-06-01"), value: 17.2 },
                    { date: new Date("2023-12-01"), value: 19.8 }
                ]
            },
            {
                name: "Tata Multi Asset Opportunities Fund",
                fund_manager: "Rahul Singh",
                description: "Invests in Equity, Debt and Exchange Traded Commodity Derivatives to generate income and capital appreciation.",
                aum: 6200,
                nav: 35.6,
                risk_category: "Very High",
                expense_ratio: 1.60,
                pe_ratio: 23.4,
                sharpe_ratio: 0.82,
                asset_allocation: [
                    { category: "Equity", percentage: 65, color: "#10b981" },
                    { category: "Debt", percentage: 15, color: "#3b82f6" },
                    { category: "Commodities", percentage: 20, color: "#eab308" }
                ],
                top_holdings: [
                    { name: "Tata Motors", ticker: "TATAMOTORS", sector: "Auto", allocation_percentage: 5.2, returns_1y: 35.6, risk_level: "High" },
                    { name: "TCS", ticker: "TCS", sector: "Technology", allocation_percentage: 4.8, returns_1y: 15.2, risk_level: "Moderate" },
                    { name: "MCX Gold", ticker: "MCXGOLD", sector: "Commodities", allocation_percentage: 18.5, returns_1y: 13.5, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 28 },
                    { date: new Date("2023-06-01"), value: 31.5 },
                    { date: new Date("2023-12-01"), value: 35.6 }
                ]
            },
            {
                name: "Kotak Multi Asset Allocator Fund",
                fund_manager: "Devender Singhal",
                description: "Primary investment in Equity & Debt mutual fund schemes and ETFs.",
                aum: 11500,
                nav: 42.1,
                risk_category: "High",
                expense_ratio: 0.65, // Low because it's FoF structure often has separate base expenses
                pe_ratio: 20.5,
                sharpe_ratio: 0.78,
                asset_allocation: [
                    { category: "Equity", percentage: 40, color: "#10b981" },
                    { category: "Debt", percentage: 40, color: "#3b82f6" },
                    { category: "Gold", percentage: 15, color: "#eab308" },
                    { category: "REITs", percentage: 5, color: "#ec4899" }
                ],
                top_holdings: [
                    { name: "Kotak Flexicap Fund", ticker: "MFUNIT", sector: "Mutual Fund", allocation_percentage: 20.0, returns_1y: 16.5, risk_level: "High" },
                    { name: "Kotak Bond Fund", ticker: "MFUNIT", sector: "Mutual Fund", allocation_percentage: 25.0, returns_1y: 6.8, risk_level: "Low" },
                    { name: "Kotak Gold ETF", ticker: "ETF", sector: "Commodities", allocation_percentage: 14.5, returns_1y: 15.1, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 36 },
                    { date: new Date("2023-06-01"), value: 39 },
                    { date: new Date("2023-12-01"), value: 42.1 }
                ]
            },
            {
                name: "UTI Multi Asset Fund",
                fund_manager: "Vetri Subramaniam",
                description: "Invests across Equity, Debt, Gold and International Equity to provide optimal risk-adjusted returns.",
                aum: 7800,
                nav: 28.4,
                risk_category: "High",
                expense_ratio: 1.58,
                pe_ratio: 19.8,
                sharpe_ratio: 0.91,
                asset_allocation: [
                    { category: "Equity", percentage: 60, color: "#10b981" },
                    { category: "Debt", percentage: 25, color: "#3b82f6" },
                    { category: "Gold", percentage: 10, color: "#eab308" },
                    { category: "Intl Equity", percentage: 5, color: "#a855f7" }
                ],
                top_holdings: [
                    { name: "ITC Ltd", ticker: "ITC", sector: "FMCG", allocation_percentage: 5.8, returns_1y: 18.5, risk_level: "Moderate" },
                    { name: "Maruti Suzuki", ticker: "MARUTI", sector: "Auto", allocation_percentage: 4.2, returns_1y: 22.1, risk_level: "High" },
                    { name: "Gold ETF", ticker: "GOLDETF", sector: "Commodities", allocation_percentage: 9.5, returns_1y: 15.6, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 22 },
                    { date: new Date("2023-06-01"), value: 25.5 },
                    { date: new Date("2023-12-01"), value: 28.4 }
                ]
            },
            {
                name: "Edelweiss Multi-Asset Allocation Fund",
                fund_manager: "Bhavesh Jain",
                description: "Dynamic allocation fund focusing on value investing across multiple asset classes.",
                aum: 4500,
                nav: 16.7,
                risk_category: "Very High",
                expense_ratio: 1.85,
                pe_ratio: 25.6,
                sharpe_ratio: 1.05,
                asset_allocation: [
                    { category: "Equity", percentage: 70, color: "#10b981" },
                    { category: "Debt", percentage: 15, color: "#3b82f6" },
                    { category: "Gold", percentage: 12, color: "#eab308" },
                    { category: "Cash", percentage: 3, color: "#9ca3af" }
                ],
                top_holdings: [
                    { name: "Bajaj Finance", ticker: "BAJFINANCE", sector: "NBFC", allocation_percentage: 6.8, returns_1y: 24.5, risk_level: "High" },
                    { name: "Asian Paints", ticker: "ASIANPAINT", sector: "Paints", allocation_percentage: 5.2, returns_1y: 16.8, risk_level: "Moderate" },
                    { name: "Sovereign Gold Bond", ticker: "SGB", sector: "Commodities", allocation_percentage: 11.5, returns_1y: 11.0, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 12.5 },
                    { date: new Date("2023-06-01"), value: 14.8 },
                    { date: new Date("2023-12-01"), value: 16.7 }
                ]
            },
            {
                name: "DSP Multi Asset Fund",
                fund_manager: "Anil Ghelani",
                description: "Balanced approach with strategic allocation to Equity, Fixed Income, and Alternative assets.",
                aum: 13200,
                nav: 52.9,
                risk_category: "High",
                expense_ratio: 1.52,
                pe_ratio: 21.7,
                sharpe_ratio: 0.87,
                asset_allocation: [
                    { category: "Equity", percentage: 55, color: "#10b981" },
                    { category: "Debt", percentage: 30, color: "#3b82f6" },
                    { category: "Gold", percentage: 12, color: "#eab308" },
                    { category: "REITs", percentage: 3, color: "#ec4899" }
                ],
                top_holdings: [
                    { name: "Kotak Mahindra Bank", ticker: "KOTAKBANK", sector: "Banking", allocation_percentage: 4.9, returns_1y: 13.2, risk_level: "Moderate" },
                    { name: "Wipro", ticker: "WIPRO", sector: "Technology", allocation_percentage: 4.5, returns_1y: 10.5, risk_level: "Moderate" },
                    { name: "Corporate Bonds", ticker: "CORPBOND", sector: "Debt", allocation_percentage: 22.0, returns_1y: 7.8, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 44 },
                    { date: new Date("2023-06-01"), value: 48.2 },
                    { date: new Date("2023-12-01"), value: 52.9 }
                ]
            },
            {
                name: "Aditya Birla SL Multi-Asset Allocation Fund",
                fund_manager: "Mahesh Patil",
                description: "Tactical asset allocation fund with focus on capital preservation and growth.",
                aum: 10500,
                nav: 38.2,
                risk_category: "High",
                expense_ratio: 1.68,
                pe_ratio: 22.9,
                sharpe_ratio: 0.84,
                asset_allocation: [
                    { category: "Equity", percentage: 50, color: "#10b981" },
                    { category: "Debt", percentage: 35, color: "#3b82f6" },
                    { category: "Gold", percentage: 15, color: "#eab308" }
                ],
                top_holdings: [
                    { name: "SBI", ticker: "SBIN", sector: "Banking", allocation_percentage: 5.5, returns_1y: 15.8, risk_level: "Moderate" },
                    { name: "HUL", ticker: "HINDUNILVR", sector: "FMCG", allocation_percentage: 4.8, returns_1y: 12.4, risk_level: "Low" },
                    { name: "Government Securities", ticker: "GSEC", sector: "Debt", allocation_percentage: 28.0, returns_1y: 6.5, risk_level: "Very Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 32 },
                    { date: new Date("2023-06-01"), value: 35.5 },
                    { date: new Date("2023-12-01"), value: 38.2 }
                ]
            },
            {
                name: "Franklin India Multi-Asset Solution Fund",
                fund_manager: "R. Janakiraman",
                description: "Global diversified approach with investments in Indian and International markets.",
                aum: 6900,
                nav: 24.6,
                risk_category: "Very High",
                expense_ratio: 1.75,
                pe_ratio: 27.3,
                sharpe_ratio: 1.12,
                asset_allocation: [
                    { category: "Equity", percentage: 65, color: "#10b981" },
                    { category: "Debt", percentage: 20, color: "#3b82f6" },
                    { category: "Intl Equity", percentage: 10, color: "#a855f7" },
                    { category: "Gold", percentage: 5, color: "#eab308" }
                ],
                top_holdings: [
                    { name: "Larsen & Toubro", ticker: "LT", sector: "Construction", allocation_percentage: 5.2, returns_1y: 28.4, risk_level: "High" },
                    { name: "Sun Pharma", ticker: "SUNPHARMA", sector: "Pharma", allocation_percentage: 4.6, returns_1y: 19.2, risk_level: "Moderate" },
                    { name: "US Tech ETF", ticker: "USTECH", sector: "International", allocation_percentage: 9.5, returns_1y: 32.5, risk_level: "Very High" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 18 },
                    { date: new Date("2023-06-01"), value: 21.5 },
                    { date: new Date("2023-12-01"), value: 24.6 }
                ]
            },
            {
                name: "Mirae Asset Aggressive Hybrid Fund",
                fund_manager: "Neelesh Surana",
                description: "Aggressive allocation strategy with higher equity exposure for long-term wealth creation.",
                aum: 15800,
                nav: 68.5,
                risk_category: "Very High",
                expense_ratio: 1.62,
                pe_ratio: 29.4,
                sharpe_ratio: 1.18,
                asset_allocation: [
                    { category: "Equity", percentage: 80, color: "#10b981" },
                    { category: "Debt", percentage: 15, color: "#3b82f6" },
                    { category: "Cash", percentage: 5, color: "#9ca3af" }
                ],
                top_holdings: [
                    { name: "HDFC Bank", ticker: "HDFCBANK", sector: "Banking", allocation_percentage: 8.2, returns_1y: 8.2, risk_level: "Moderate" },
                    { name: "Reliance Industries", ticker: "RELIANCE", sector: "Energy", allocation_percentage: 7.5, returns_1y: 12.4, risk_level: "High" },
                    { name: "Infosys", ticker: "INFY", sector: "Technology", allocation_percentage: 6.8, returns_1y: 9.5, risk_level: "High" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 52 },
                    { date: new Date("2023-06-01"), value: 60.5 },
                    { date: new Date("2023-12-01"), value: 68.5 }
                ]
            },
            {
                name: "Invesco India Multi-Asset Fund",
                fund_manager: "Taher Badshah",
                description: "Conservative multi-asset approach with focus on stable returns and lower volatility.",
                aum: 5200,
                nav: 31.8,
                risk_category: "Moderate",
                expense_ratio: 1.48,
                pe_ratio: 18.2,
                sharpe_ratio: 0.76,
                asset_allocation: [
                    { category: "Equity", percentage: 45, color: "#10b981" },
                    { category: "Debt", percentage: 40, color: "#3b82f6" },
                    { category: "Gold", percentage: 10, color: "#eab308" },
                    { category: "Cash", percentage: 5, color: "#9ca3af" }
                ],
                top_holdings: [
                    { name: "Nestle India", ticker: "NESTLEIND", sector: "FMCG", allocation_percentage: 4.2, returns_1y: 14.8, risk_level: "Low" },
                    { name: "ICICI Bank", ticker: "ICICIBANK", sector: "Banking", allocation_percentage: 3.8, returns_1y: 14.2, risk_level: "Moderate" },
                    { name: "AAA Corporate Bonds", ticker: "CORPBOND", sector: "Debt", allocation_percentage: 32.0, returns_1y: 7.2, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 27.5 },
                    { date: new Date("2023-06-01"), value: 29.8 },
                    { date: new Date("2023-12-01"), value: 31.8 }
                ]
            },
            {
                name: "HDFC Corporate Bond Fund",
                fund_manager: "Anupam Joshi",
                description: "Invests predominantly in AA+ and above rated corporate bonds.",
                aum: 28000,
                nav: 29.5,
                risk_category: "Low",
                expense_ratio: 0.60,
                pe_ratio: 0,
                sharpe_ratio: 1.1,
                asset_allocation: [
                    { category: "Debt", percentage: 95, color: "#3b82f6" },
                    { category: "Cash", percentage: 5, color: "#9ca3af" }
                ],
                top_holdings: [
                    { name: "REC Ltd Bond", ticker: "RECLTD", sector: "Financials", allocation_percentage: 8.5, returns_1y: 7.2, risk_level: "Low" },
                    { name: "PFC Bond", ticker: "PFC", sector: "Financials", allocation_percentage: 7.2, returns_1y: 7.4, risk_level: "Low" },
                    { name: "HDFC Bank Bond", ticker: "HDFCBOND", sector: "Financials", allocation_percentage: 6.8, returns_1y: 7.8, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 27 },
                    { date: new Date("2023-06-01"), value: 28.2 },
                    { date: new Date("2023-12-01"), value: 29.5 }
                ]
            },
            {
                name: "SBI Magnum Gilt Fund",
                fund_manager: "Dinesh Ahuja",
                description: "Invests in government securities across maturities.",
                aum: 9500,
                nav: 62.4,
                risk_category: "Low",
                expense_ratio: 0.95,
                pe_ratio: 0,
                sharpe_ratio: 1.2,
                asset_allocation: [
                    { category: "Debt", percentage: 98, color: "#3b82f6" },
                    { category: "Cash", percentage: 2, color: "#9ca3af" }
                ],
                top_holdings: [
                    { name: "GOI Sec 2032", ticker: "GOI2032", sector: "Government", allocation_percentage: 25.0, returns_1y: 7.5, risk_level: "Low" },
                    { name: "GOI Sec 2028", ticker: "GOI2028", sector: "Government", allocation_percentage: 20.0, returns_1y: 7.2, risk_level: "Low" },
                    { name: "State Dev Loan", ticker: "SDL", sector: "Government", allocation_percentage: 15.0, returns_1y: 7.6, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 58 },
                    { date: new Date("2023-06-01"), value: 60.1 },
                    { date: new Date("2023-12-01"), value: 62.4 }
                ]
            },
            {
                name: "Nippon India ETF Nifty 50 BeES",
                fund_manager: "Aman Lamba",
                description: "Replicates the composition of the Nifty 50 Index.",
                aum: 32000,
                nav: 255.8,
                risk_category: "Very High",
                expense_ratio: 0.05,
                pe_ratio: 22.5,
                sharpe_ratio: 0.95,
                asset_allocation: [
                    { category: "Equity", percentage: 100, color: "#10b981" }
                ],
                top_holdings: [
                    { name: "HDFC Bank", ticker: "HDFCBANK", sector: "Banking", allocation_percentage: 11.2, returns_1y: 8.2, risk_level: "Moderate" },
                    { name: "Reliance Industries", ticker: "RELIANCE", sector: "Energy", allocation_percentage: 9.8, returns_1y: 12.4, risk_level: "High" },
                    { name: "ICICI Bank", ticker: "ICICIBANK", sector: "Banking", allocation_percentage: 7.5, returns_1y: 14.2, risk_level: "Moderate" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 210 },
                    { date: new Date("2023-06-01"), value: 235 },
                    { date: new Date("2023-12-01"), value: 255.8 }
                ]
            },
            {
                name: "SBI Gold ETF",
                fund_manager: "Raviprakash Sharma",
                description: "Tracks the domestic price of physical gold.",
                aum: 4200,
                nav: 61.2,
                risk_category: "High",
                expense_ratio: 0.50,
                pe_ratio: 0,
                sharpe_ratio: 0.8,
                asset_allocation: [
                    { category: "Gold", percentage: 100, color: "#eab308" }
                ],
                top_holdings: [
                    { name: "Physical Gold", ticker: "GOLD", sector: "Commodities", allocation_percentage: 100.0, returns_1y: 12.5, risk_level: "Low" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 54 },
                    { date: new Date("2023-06-01"), value: 58.5 },
                    { date: new Date("2023-12-01"), value: 61.2 }
                ]
            },
            {
                name: "SBI Small Cap Fund",
                fund_manager: "R. Srinivasan",
                description: "This fund aims to provide aggressive growth potential by investing in high-growth small-sized companies.",
                aum: 25000,
                nav: 156.4,
                risk_category: "Very High",
                expense_ratio: 0.68,
                pe_ratio: 28.5,
                sharpe_ratio: 1.35,
                asset_allocation: [
                    { category: "Equity", percentage: 95, color: "#10b981" },
                    { category: "Cash", percentage: 5, color: "#9ca3af" }
                ],
                top_holdings: [
                    { name: "Blue Star", ticker: "BLUESTARCO", sector: "Consumer Durables", allocation_percentage: 4.2, returns_1y: 35.4, risk_level: "High" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 120 },
                    { date: new Date("2023-06-01"), value: 135 },
                    { date: new Date("2023-12-01"), value: 156.4 }
                ]
            },
            {
                name: "Axis Midcap Fund",
                fund_manager: "Shreyash Devalkar",
                description: "Focuses on quality mid-sized companies with strong growth prospects and competitive advantages.",
                aum: 22000,
                nav: 88.5,
                risk_category: "Very High",
                expense_ratio: 0.55,
                pe_ratio: 32.1,
                sharpe_ratio: 1.15,
                asset_allocation: [
                    { category: "Equity", percentage: 98, color: "#10b981" },
                    { category: "Cash", percentage: 2, color: "#9ca3af" }
                ],
                top_holdings: [
                    { name: "Cholamandalam Finance", ticker: "CHOLAFIN", sector: "Finance", allocation_percentage: 5.5, returns_1y: 28.2, risk_level: "High" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 72 },
                    { date: new Date("2023-06-01"), value: 80 },
                    { date: new Date("2023-12-01"), value: 88.5 }
                ]
            },
            {
                name: "ICICI Prudential Nasdaq 100 Index Fund",
                fund_manager: "Priyanka Khandelwal",
                description: "Provides exposure to the top 100 non-financial companies listed on Nasdaq through a passive investment strategy.",
                aum: 3500,
                nav: 18.2,
                risk_category: "Very High",
                expense_ratio: 0.50,
                pe_ratio: 35.0,
                sharpe_ratio: 1.45,
                asset_allocation: [
                    { category: "Intl Equity", percentage: 100, color: "#a855f7" }
                ],
                top_holdings: [
                    { name: "Apple Inc", ticker: "AAPL", sector: "Technology", allocation_percentage: 12.5, returns_1y: 42.1, risk_level: "High" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 12 },
                    { date: new Date("2023-06-01"), value: 15.5 },
                    { date: new Date("2023-12-01"), value: 18.2 }
                ]
            },
            {
                name: "HDFC Nifty 50 Index Fund",
                fund_manager: "Nirman Morakhia",
                description: "A low-cost passive fund that tracks the Nifty 50 Index, offering broad exposure to India's largest companies.",
                aum: 12500,
                nav: 185.6,
                risk_category: "Very High",
                expense_ratio: 0.20,
                pe_ratio: 22.5,
                sharpe_ratio: 0.98,
                asset_allocation: [
                    { category: "Equity", percentage: 100, color: "#10b981" }
                ],
                top_holdings: [
                    { name: "Reliance Industries", ticker: "RELIANCE", sector: "Energy", allocation_percentage: 9.2, returns_1y: 12.4, risk_level: "High" }
                ],
                historical_nav: [
                    { date: new Date("2023-01-01"), value: 160 },
                    { date: new Date("2023-06-01"), value: 172 },
                    { date: new Date("2023-12-01"), value: 185.6 }
                ]
            }
        ];

        await Fund.insertMany(seedData);
        res.json({ message: 'Funds seeded successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Seed failed', error: error.message });
    }
});

module.exports = router;
