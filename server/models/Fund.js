const mongoose = require('mongoose');

const AssetAllocationSchema = new mongoose.Schema({
  category: { type: String, required: true }, // e.g., Equity, Debt, Gold, Real Estate
  percentage: { type: Number, required: true },
  color: { type: String, required: true } // For chart visualization
});

const HoldingSchema = new mongoose.Schema({
  name: { type: String, required: true },
  ticker: { type: String },
  sector: { type: String },
  allocation_percentage: { type: Number, required: true },
  returns_1y: { type: Number }, // Brief asset analysis data
  risk_level: { type: String } // Low, Moderate, High
});

const FundSchema = new mongoose.Schema({
  name: { type: String, required: true },
  fund_manager: { type: String },
  description: { type: String },
  aum: { type: Number }, // Assets Under Management in Crores
  nav: { type: Number }, // Net Asset Value
  risk_category: { type: String }, // Very High, Moderate, etc.
  expense_ratio: { type: Number },
  pe_ratio: { type: Number },
  sharpe_ratio: { type: Number },
  
  asset_allocation: [AssetAllocationSchema], // High level split
  top_holdings: [HoldingSchema], // Detailed assets
  
  historical_nav: [
    {
      date: { type: Date, required: true },
      value: { type: Number, required: true }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Fund', FundSchema);
