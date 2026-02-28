import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, ArrowRight, PieChart } from 'lucide-react';

const FundCard = ({ fund }) => {
    // Calculate growth percentage (simulated from historical NAV)
    const growthPercentage = fund.historical_nav && fund.historical_nav.length > 1
        ? (((fund.nav - fund.historical_nav[0].value) / fund.historical_nav[0].value) * 100).toFixed(2)
        : 0;

    const isPositiveGrowth = growthPercentage >= 0;

    // Get risk color
    const getRiskColor = (risk) => {
        switch (risk) {
            case 'Very High': return 'bg-red-500/20 text-red-400 border-red-500/30';
            case 'High': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
            case 'Moderate': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
            default: return 'bg-green-500/20 text-green-400 border-green-500/30';
        }
    };

    // Get primary asset allocation
    const primaryAsset = fund.asset_allocation && fund.asset_allocation.length > 0
        ? fund.asset_allocation.reduce((prev, current) =>
            (prev.percentage > current.percentage) ? prev : current
        )
        : null;

    return (
        <Link to={`/analysis/${fund._id}`}>
            <motion.div
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ duration: 0.3 }}
                className="group relative bg-gradient-to-br from-surface/40 to-surface/20 backdrop-blur-xl rounded-2xl p-6 border border-white/10 hover:border-primary/50 transition-all duration-300 cursor-pointer overflow-hidden h-full"
            >
                {/* Gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Content */}
                <div className="relative z-10">
                    {/* Header with Risk Badge */}
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-primary transition-colors line-clamp-2">
                                {fund.name}
                            </h3>
                            <p className="text-sm text-gray-400">{fund.fund_manager}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getRiskColor(fund.risk_category)} whitespace-nowrap ml-2`}>
                            {fund.risk_category}
                        </span>
                    </div>

                    {/* NAV and Growth */}
                    <div className="mb-4 pb-4 border-b border-white/5">
                        <div className="flex items-baseline justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">NAV</p>
                                <p className="text-3xl font-bold text-white">₹{fund.nav}</p>
                            </div>
                            <div className={`flex items-center gap-1 px-3 py-1.5 rounded-lg ${isPositiveGrowth ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                {isPositiveGrowth ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                <span className="text-sm font-semibold">{isPositiveGrowth ? '+' : ''}{growthPercentage}%</span>
                            </div>
                        </div>
                    </div>

                    {/* Key Metrics Grid */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">AUM (Cr)</p>
                            <p className="text-lg font-semibold text-white">₹{fund.aum.toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Sharpe Ratio</p>
                            <p className="text-lg font-semibold text-white">{fund.sharpe_ratio}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Expense Ratio</p>
                            <p className="text-lg font-semibold text-white">{fund.expense_ratio}%</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">P/E Ratio</p>
                            <p className="text-lg font-semibold text-white">{fund.pe_ratio}</p>
                        </div>
                    </div>

                    {/* Asset Allocation Preview */}
                    {primaryAsset && (
                        <div className="mb-4 p-3 bg-white/5 rounded-lg border border-white/5">
                            <div className="flex items-center gap-2 mb-2">
                                <PieChart size={14} className="text-primary" />
                                <p className="text-xs text-gray-400 uppercase tracking-wide">Primary Allocation</p>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-white">{primaryAsset.category}</span>
                                <span className="text-sm font-bold text-primary">{primaryAsset.percentage}%</span>
                            </div>
                        </div>
                    )}

                    {/* View Analysis Button */}
                    <div className="flex items-center justify-between text-primary group-hover:text-white transition-colors">
                        <span className="text-sm font-semibold">View Analysis</span>
                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>

                {/* Decorative corner accent */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </motion.div>
        </Link>
    );
};

export default FundCard;
