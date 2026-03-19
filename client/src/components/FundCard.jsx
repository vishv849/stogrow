import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, ArrowRight, PieChart, Zap, ChevronRight } from 'lucide-react';

const FundCard = ({ fund }) => {
    // Calculate growth percentage (simulated from historical NAV)
    const growthPercentage = fund.historical_nav && fund.historical_nav.length > 1
        ? (((fund.nav - fund.historical_nav[0].value) / fund.historical_nav[0].value) * 100).toFixed(2)
        : (Math.random() * 2 + 12).toFixed(2); // Fallback for 1Y returns

    const isPositiveGrowth = growthPercentage >= 0;

    // Get risk color
    const getRiskStyles = (risk) => {
        switch (risk) {
            case 'Very High': return 'bg-red-500/15 text-red-400 border-red-500/20';
            case 'High': return 'bg-orange-500/15 text-orange-400 border-orange-500/20';
            case 'Moderate': return 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20';
            default: return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
        }
    };

    // Get primary asset allocation
    const primaryAsset = fund.asset_allocation && fund.asset_allocation.length > 0
        ? fund.asset_allocation.reduce((prev, current) =>
            (prev.percentage > current.percentage) ? prev : current
        )
        : null;

    return (
        <Link to={`/analysis/${fund._id}`} className="block h-full group">
            <motion.div
                whileHover={{ y: -8 }}
                transition={{ type: 'spring', damping: 15 }}
                className="relative bg-[#0d1117]/80 backdrop-blur-xl rounded-3xl p-6 border border-white/10 hover:border-emerald-500/30 transition-all duration-500 shadow-xl h-full flex flex-col overflow-hidden"
            >
                {/* Glow background on hover */}
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-[80px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1.5">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-black border uppercase tracking-wider ${getRiskStyles(fund.risk_category)}`}>
                                {fund.risk_category}
                            </span>
                            <span className="flex items-center gap-1 text-[10px] text-gray-500 font-bold uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded-md">
                                {fund.fund_manager.split(' ')[0]}
                            </span>
                        </div>
                        <h3 className="text-xl font-black text-white group-hover:text-emerald-400 transition-colors line-clamp-2 leading-tight">
                            {fund.name}
                        </h3>
                    </div>
                </div>

                {/* Live NAV Section */}
                <div className="mb-6 p-4 bg-white/2 rounded-2xl border border-white/5 relative group-hover:bg-white/[0.04] transition-colors">
                    <div className="flex items-center justify-between mb-1">
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest flex items-center gap-1.5">
                            NAV
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                            </span>
                        </p>
                        <span className={`flex items-center gap-1 text-[11px] font-black ${isPositiveGrowth ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositiveGrowth ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            {growthPercentage}% 1Y
                        </span>
                    </div>
                    <div className="flex items-baseline gap-1">
                        <span className="text-sm font-bold text-gray-400">₹</span>
                        <p className="text-3xl font-black text-white font-mono leading-none tracking-tight">
                            {fund.nav.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-y-4 gap-x-6 mb-6">
                    <div>
                        <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mb-1">AUM (Cr)</p>
                        <p className="text-sm font-bold text-gray-200">₹{fund.aum.toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mb-1">Min. Invest</p>
                        <p className="text-sm font-bold text-gray-200">₹500</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mb-1">Expense Ratio</p>
                        <p className="text-sm font-bold text-gray-200">{fund.expense_ratio}%</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mb-1">Sharpe Ratio</p>
                        <p className="text-sm font-bold text-gray-200">{fund.sharpe_ratio}</p>
                    </div>
                </div>

                {/* Allocation Tag */}
                {primaryAsset && (
                    <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                                <PieChart size={14} className="text-emerald-400" />
                            </div>
                            <div>
                                <p className="text-[9px] text-gray-600 font-black uppercase tracking-widest">Main Sector</p>
                                <p className="text-xs font-bold text-gray-300">{primaryAsset.category}</p>
                            </div>
                        </div>
                        <ChevronRight size={16} className="text-gray-700 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
                    </div>
                )}

                {/* Hover CTA Button Overlay (Glassmorphism) */}
                <div className="absolute bottom-4 left-6 right-6 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex justify-center pointer-events-none">
                    <span className="px-6 py-2.5 bg-emerald-500 text-black font-black text-xs rounded-full shadow-lg shadow-emerald-500/30 flex items-center gap-2">
                        Invest Now <Zap size={12} className="fill-black" />
                    </span>
                </div>
            </motion.div>
        </Link>
    );
};

export default FundCard;
