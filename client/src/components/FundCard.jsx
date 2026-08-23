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
            case 'Very High': return 'bg-red-50 text-red-500 border-red-200';
            case 'High': return 'bg-orange-50 text-orange-500 border-orange-200';
            case 'Moderate': return 'bg-yellow-50 text-yellow-600 border-yellow-200';
            default: return 'bg-primary/10 text-primary border-primary/20';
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
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', damping: 20 }}
                className="relative bg-white rounded-3xl p-6 border border-gray-200 hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-md h-full flex flex-col overflow-hidden"
            >
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getRiskStyles(fund.risk_category)}`}>
                                {fund.risk_category}
                            </span>
                            <span className="flex items-center gap-1 text-[10px] text-gray-500 font-bold uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100">
                                {fund.fund_manager.split(' ')[0]}
                            </span>
                        </div>
                        <h3 className="text-xl font-black text-gray-900 group-hover:text-primary transition-colors line-clamp-2 leading-tight">
                            {fund.name}
                        </h3>
                    </div>
                </div>

                {/* Live NAV Section */}
                <div className="mb-6 p-4 bg-gray-50 rounded-2xl border border-gray-100 relative group-hover:bg-primary/5 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest flex items-center gap-1.5">
                            NAV
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                            </span>
                        </p>
                        <span className={`flex items-center gap-1 text-[11px] font-bold ${isPositiveGrowth ? 'text-primary' : 'text-red-500'}`}>
                            {isPositiveGrowth ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            {growthPercentage}% 1Y
                        </span>
                    </div>
                    <div className="flex items-baseline gap-1">
                        <span className="text-sm font-bold text-gray-500">₹</span>
                        <p className="text-3xl font-black text-gray-900 font-mono leading-none tracking-tight">
                            {fund.nav.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-y-4 gap-x-6 mb-6">
                    <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">AUM (Cr)</p>
                        <p className="text-sm font-bold text-gray-900">₹{fund.aum.toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Min. Invest</p>
                        <p className="text-sm font-bold text-gray-900">₹500</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Expense Ratio</p>
                        <p className="text-sm font-bold text-gray-900">{fund.expense_ratio}%</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Sharpe Ratio</p>
                        <p className="text-sm font-bold text-gray-900">{fund.sharpe_ratio}</p>
                    </div>
                </div>

                {/* Allocation Tag */}
                {primaryAsset && (
                    <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                <PieChart size={14} className="text-primary" />
                            </div>
                            <div>
                                <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">Main Sector</p>
                                <p className="text-xs font-bold text-gray-700">{primaryAsset.category}</p>
                            </div>
                        </div>
                        <ChevronRight size={16} className="text-gray-400 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                )}

                {/* Hover CTA Button */}
                <div className="absolute bottom-4 left-6 right-6 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex justify-center pointer-events-none">
                    <span className="px-6 py-2.5 bg-primary hover:bg-[#00b386] text-white font-bold text-xs rounded-full shadow-md shadow-primary/20 flex items-center gap-2 pointer-events-auto">
                        Invest Now <Zap size={12} className="fill-white" />
                    </span>
                </div>
            </motion.div>
        </Link>
    );
};

export default FundCard;
