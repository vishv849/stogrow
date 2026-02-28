import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FundCard from '../components/FundCard';
import { motion } from 'framer-motion';
import { TrendingUp, DollarSign, PieChart, Award } from 'lucide-react';

const Dashboard = () => {
    const [funds, setFunds] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFunds = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/funds`);
                setFunds(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchFunds();
    }, []);

    // Calculate statistics
    const totalFunds = funds.length;
    const totalAUM = funds.reduce((sum, fund) => sum + fund.aum, 0);
    const avgSharpeRatio = funds.length > 0
        ? (funds.reduce((sum, fund) => sum + fund.sharpe_ratio, 0) / funds.length).toFixed(2)
        : 0;
    const bestPerformer = funds.length > 0
        ? funds.reduce((best, fund) => fund.sharpe_ratio > best.sharpe_ratio ? fund : best, funds[0])
        : null;

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="p-8 pb-20 max-w-7xl mx-auto">
            <header className="mb-8 text-center md:text-left">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-5xl font-extrabold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent mb-2"
                >
                    Multi-Allocation Funds
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="text-lg text-gray-400 font-light"
                >
                    Analyze and compare diversified asset strategies for optimal growth.
                </motion.p>
            </header>

            {/* Summary Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-gradient-to-br from-primary/20 to-primary/5 backdrop-blur-xl rounded-2xl p-6 border border-primary/20"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-primary/20 rounded-lg">
                            <PieChart size={24} className="text-primary" />
                        </div>
                        <p className="text-sm text-gray-400 uppercase tracking-wide">Total Funds</p>
                    </div>
                    <p className="text-4xl font-bold text-white">{totalFunds}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gradient-to-br from-green-500/20 to-green-500/5 backdrop-blur-xl rounded-2xl p-6 border border-green-500/20"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-green-500/20 rounded-lg">
                            <DollarSign size={24} className="text-green-400" />
                        </div>
                        <p className="text-sm text-gray-400 uppercase tracking-wide">Total AUM</p>
                    </div>
                    <p className="text-4xl font-bold text-white">₹{(totalAUM / 1000).toFixed(1)}K Cr</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-gradient-to-br from-blue-500/20 to-blue-500/5 backdrop-blur-xl rounded-2xl p-6 border border-blue-500/20"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-500/20 rounded-lg">
                            <TrendingUp size={24} className="text-blue-400" />
                        </div>
                        <p className="text-sm text-gray-400 uppercase tracking-wide">Avg Sharpe Ratio</p>
                    </div>
                    <p className="text-4xl font-bold text-white">{avgSharpeRatio}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-gradient-to-br from-yellow-500/20 to-yellow-500/5 backdrop-blur-xl rounded-2xl p-6 border border-yellow-500/20"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-yellow-500/20 rounded-lg">
                            <Award size={24} className="text-yellow-400" />
                        </div>
                        <p className="text-sm text-gray-400 uppercase tracking-wide">Best Performer</p>
                    </div>
                    <p className="text-lg font-bold text-white truncate">{bestPerformer?.name.split(' ')[0]}</p>
                    <p className="text-sm text-gray-400">Sharpe: {bestPerformer?.sharpe_ratio}</p>
                </motion.div>
            </div>

            {/* Fund Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {funds.map((fund, index) => (
                    <motion.div
                        key={fund._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 + index * 0.05, duration: 0.4 }}
                    >
                        <FundCard fund={fund} />
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;

