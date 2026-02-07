import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck, Activity } from 'lucide-react';

const FundCard = ({ fund }) => {
    const navigate = useNavigate();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="glass-card hover:border-primary/50 cursor-pointer group"
            onClick={() => navigate(`/analysis/${fund._id}`)}
        >
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">{fund.name}</h3>
                    <p className="text-sm text-gray-400 mt-1">{fund.fund_manager}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium border
          ${fund.risk_category.includes('High') ? 'bg-red-500/20 border-red-500/50 text-red-200' :
                        fund.risk_category.includes('Moderate') ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-200' :
                            'bg-green-500/20 border-green-500/50 text-green-200'}
        `}>
                    {fund.risk_category}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4 text-sm text-gray-300">
                <div>
                    <span className="block text-xs text-gray-500 uppercase tracking-wide">AUM</span>
                    <span className="font-semibold text-white">₹{fund.aum} Cr</span>
                </div>
                <div>
                    <span className="block text-xs text-gray-500 uppercase tracking-wide">Sharpe Ratio</span>
                    <span className="font-semibold text-white">{fund.sharpe_ratio}</span>
                </div>
                <div>
                    <span className="block text-xs text-gray-500 uppercase tracking-wide">Expense Ratio</span>
                    <span className="font-semibold text-white">{fund.expense_ratio}%</span>
                </div>
                <div>
                    <span className="block text-xs text-gray-500 uppercase tracking-wide">NAV</span>
                    <span className="font-semibold text-white">₹{fund.nav}</span>
                </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center text-primary font-medium text-sm">
                <span className="flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                    View Analysis <ArrowUpRight size={16} />
                </span>
            </div>
        </motion.div>
    );
};

export default FundCard;
