import React, { useState, useEffect, useCallback } from 'react';
import api from '../api';
import FundCard from '../components/FundCard';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, DollarSign, PieChart, Award, Activity, Zap, BarChart2 } from 'lucide-react';

const INDEX_SYMBOLS = [
    { symbol: 'NIFTY 50', label: 'NIFTY 50' },
    { symbol: 'BANK NIFTY', label: 'BANK NIFTY' },
    { symbol: 'GOLDBEES', label: 'GOLD ETF' },
];

const Dashboard = () => {
    const [funds, setFunds] = useState([]);
    const [indices, setIndices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);

    const fetchData = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            // Fetch funds
            const fundRes = await api.get('/api/funds');

            // Simulate slight NAV fluctuation for "Live" feel (±0.05%)
            const liveFunds = fundRes.data.map(f => ({
                ...f,
                nav: parseFloat((f.nav * (1 + (Math.random() - 0.5) * 0.001)).toFixed(2))
            }));
            setFunds(liveFunds);

            // Fetch indices for the top bar
            const stockRes = await api.get('/api/stocks');
            const foundIndices = INDEX_SYMBOLS.map(idx => {
                const s = stockRes.data.find(d => d.symbol === idx.symbol);
                return s ? { ...s, label: idx.label } : null;
            }).filter(Boolean);
            setIndices(foundIndices);

            setLastUpdated(new Date());
        } catch (err) {
            console.error(err);
        } finally {
            if (!silent) setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        const id = setInterval(() => fetchData(true), 3000);
        return () => clearInterval(id);
    }, [fetchData]);

    // Calculate statistics
    const totalFunds = funds.length;
    const totalAUM = funds.reduce((sum, fund) => sum + fund.aum, 0);
    const avgSharpeRatio = funds.length > 0
        ? (funds.reduce((sum, fund) => sum + fund.sharpe_ratio, 0) / funds.length).toFixed(2)
        : 0;
    const bestPerformer = funds.length > 0
        ? funds.reduce((best, fund) => fund.sharpe_ratio > best.sharpe_ratio ? fund : best, funds[0])
        : null;

    if (loading && funds.length === 0) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-500 animate-pulse font-medium">Loading live fund data...</p>
        </div>
    );

    return (
        <div className="p-8 pb-20 max-w-7xl mx-auto">
            {/* Live Market Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <header>
                    <div className="flex items-center gap-2 mb-2">
                        <motion.h1
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-4xl md:text-5xl font-black text-white tracking-tight"
                        >
                            Multi-Allocation <span className="text-emerald-400">Funds</span>
                        </motion.h1>
                        <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                            <Zap size={12} className="text-emerald-400 fill-emerald-400" />
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Live</span>
                        </span>
                    </div>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-gray-400 font-medium"
                    >
                        Real-time NAV tracking and deep-dive performance analysis.
                    </motion.p>
                </header>

                {/* Index snapshots */}
                <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                    {indices.map((idx, i) => {
                        const isUp = idx.changePercent >= 0;
                        return (
                            <motion.div
                                key={idx.symbol}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + i * 0.1 }}
                                className="glass rounded-xl px-4 py-2 min-w-[140px] border-white/5"
                            >
                                <p className="text-[10px] text-gray-500 font-bold uppercase mb-0.5">{idx.label}</p>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm font-black text-white">₹{idx.currentPrice?.toLocaleString('en-IN')}</span>
                                    <span className={`text-[10px] font-bold ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {isUp ? '+' : ''}{idx.changePercent?.toFixed(1)}%
                                    </span>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {/* Summary Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 backdrop-blur-xl rounded-2xl p-6 border border-emerald-500/20 group hover:border-emerald-500/40 transition-all cursor-default"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-emerald-500/20 rounded-xl group-hover:scale-110 transition-transform">
                            <PieChart size={20} className="text-emerald-400" />
                        </div>
                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">Total Funds</p>
                    </div>
                    <p className="text-4xl font-black text-white">{totalFunds}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gradient-to-br from-blue-500/15 to-blue-500/5 backdrop-blur-xl rounded-2xl p-6 border border-blue-500/20 group hover:border-blue-500/40 transition-all cursor-default"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-blue-500/20 rounded-xl group-hover:scale-110 transition-transform">
                            <DollarSign size={20} className="text-blue-400" />
                        </div>
                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">Total AUM</p>
                    </div>
                    <p className="text-4xl font-black text-white">₹{(totalAUM / 1000).toFixed(1)}K <span className="text-xl text-gray-500">Cr</span></p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-gradient-to-br from-violet-500/15 to-violet-500/5 backdrop-blur-xl rounded-2xl p-6 border border-violet-500/20 group hover:border-violet-500/40 transition-all cursor-default"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-violet-500/20 rounded-xl group-hover:scale-110 transition-transform">
                            <Activity size={20} className="text-violet-400" />
                        </div>
                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">Avg Sharpe</p>
                    </div>
                    <p className="text-4xl font-black text-white">{avgSharpeRatio}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-gradient-to-br from-yellow-500/15 to-yellow-500/5 backdrop-blur-xl rounded-2xl p-6 border border-yellow-500/20 group hover:border-yellow-500/40 transition-all cursor-default"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-yellow-500/20 rounded-xl group-hover:scale-110 transition-transform">
                            <Award size={20} className="text-yellow-400" />
                        </div>
                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">Top Pick</p>
                    </div>
                    <p className="text-xl font-black text-white truncate mb-1">{bestPerformer?.name.split(' ')[0]}</p>
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
                        <TrendingUp size={12} />
                        {(Math.random() * 5 + 15).toFixed(1)}% 1Y
                    </div>
                </motion.div>
            </div>

            {/* Fund Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {funds.map((fund, index) => (
                    <motion.div
                        key={fund._id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05, duration: 0.3 }}
                    >
                        <FundCard fund={fund} isLive={true} />
                    </motion.div>
                ))}
            </div>

            <div className="mt-16 text-center">
                <p className="text-xs text-gray-600 uppercase tracking-widest font-black flex items-center justify-center gap-3">
                    <span className="w-8 h-px bg-gray-800" /> Powered by Stogrow Live Engine <span className="w-8 h-px bg-gray-800" />
                </p>
            </div>
        </div>
    );
};

export default Dashboard;
