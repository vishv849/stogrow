import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Wallet, Plus, ArrowUpRight, Clock, DollarSign, BarChart2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SellModal from '../components/SellModal';

const Portfolio = () => {
    const [portfolio, setPortfolio] = useState([]);
    const [stockHoldings, setStockHoldings] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showDepositModal, setShowDepositModal] = useState(false);
    const [depositAmount, setDepositAmount] = useState('');
    const [showSellModal, setShowSellModal] = useState(false);
    const [selectedInvestment, setSelectedInvestment] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        if (!token) {
            navigate('/dashboard');
            return;
        }

        setUser(JSON.parse(userData));
        fetchPortfolio();
        fetchTransactions();
        fetchStockHoldings();
    }, []);

    const fetchPortfolio = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/investments/portfolio`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPortfolio(response.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const fetchTransactions = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/investments/transactions`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTransactions(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchStockHoldings = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/orders/holdings`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStockHoldings(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeposit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/investments/wallet/deposit`,
                { amount: parseFloat(depositAmount) },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            // Update user data
            const updatedUser = { ...user, wallet: response.data.wallet };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));

            setShowDepositModal(false);
            setDepositAmount('');
            fetchTransactions();
            alert('Deposit successful!');
        } catch (error) {
            alert(error.response?.data?.message || 'Deposit failed');
        }
    };

    const handleSellSuccess = (data) => {
        // Update user data with new wallet balance
        const updatedUser = JSON.parse(localStorage.getItem('user'));
        setUser(updatedUser);

        // Refresh portfolio and transactions
        fetchPortfolio();
        fetchTransactions();

        setShowSellModal(false);
        setSelectedInvestment(null);
    };

    const handleSellClick = (investment) => {
        setSelectedInvestment(investment);
        setShowSellModal(true);
    };

    const totalInvested = portfolio.reduce((sum, inv) => sum + inv.investedAmount, 0);
    const currentValue = portfolio.reduce((sum, inv) => sum + inv.currentValue, 0);
    const totalReturns = currentValue - totalInvested;
    const returnsPercentage = totalInvested > 0 ? ((totalReturns / totalInvested) * 100).toFixed(2) : 0;

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="p-8 pb-20 max-w-7xl mx-auto">
            {/* Header */}
            <header className="mb-8">
                <h1 className="text-5xl font-extrabold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent mb-2">
                    My Portfolio
                </h1>
                <p className="text-lg text-gray-400">Track your investments and manage your funds</p>
            </header>

            {/* Portfolio Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-br from-primary/20 to-primary/5 backdrop-blur-xl rounded-2xl p-6 border border-primary/20"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <Wallet size={24} className="text-primary" />
                        <p className="text-sm text-gray-400 uppercase tracking-wide">Wallet Balance</p>
                    </div>
                    <p className="text-4xl font-bold text-white">₹{user?.wallet?.balance?.toLocaleString() || 0}</p>
                    <button
                        onClick={() => setShowDepositModal(true)}
                        className="mt-4 flex items-center gap-2 px-4 py-2 bg-primary/20 hover:bg-primary/30 rounded-lg text-primary text-sm font-semibold transition-colors"
                    >
                        <Plus size={16} />
                        Add Money
                    </button>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-gradient-to-br from-blue-500/20 to-blue-500/5 backdrop-blur-xl rounded-2xl p-6 border border-blue-500/20"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <DollarSign size={24} className="text-blue-400" />
                        <p className="text-sm text-gray-400 uppercase tracking-wide">Invested</p>
                    </div>
                    <p className="text-4xl font-bold text-white">₹{totalInvested.toLocaleString()}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gradient-to-br from-green-500/20 to-green-500/5 backdrop-blur-xl rounded-2xl p-6 border border-green-500/20"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <TrendingUp size={24} className="text-green-400" />
                        <p className="text-sm text-gray-400 uppercase tracking-wide">Current Value</p>
                    </div>
                    <p className="text-4xl font-bold text-white">₹{currentValue.toLocaleString()}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className={`bg-gradient-to-br ${totalReturns >= 0 ? 'from-green-500/20 to-green-500/5 border-green-500/20' : 'from-red-500/20 to-red-500/5 border-red-500/20'} backdrop-blur-xl rounded-2xl p-6 border`}
                >
                    <div className="flex items-center gap-3 mb-2">
                        {totalReturns >= 0 ? <TrendingUp size={24} className="text-green-400" /> : <TrendingDown size={24} className="text-red-400" />}
                        <p className="text-sm text-gray-400 uppercase tracking-wide">Total Returns</p>
                    </div>
                    <p className={`text-4xl font-bold ${totalReturns >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {totalReturns >= 0 ? '+' : ''}₹{totalReturns.toLocaleString()}
                    </p>
                    <p className={`text-sm ${totalReturns >= 0 ? 'text-green-400' : 'text-red-400'} mt-1`}>
                        {totalReturns >= 0 ? '+' : ''}{returnsPercentage}%
                    </p>
                </motion.div>
            </div>

            {/* Holdings */}
            <div className="mb-12">
                <h2 className="text-2xl font-bold text-white mb-6">Your Holdings</h2>
                {portfolio.length === 0 ? (
                    <div className="bg-surface/30 backdrop-blur-xl rounded-2xl p-12 border border-white/10 text-center">
                        <p className="text-gray-400 mb-4">You haven't invested in any funds yet</p>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="px-6 py-3 bg-primary hover:bg-primary/90 rounded-xl text-white font-semibold transition-colors"
                        >
                            Explore Funds
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {portfolio.map((investment, index) => (
                            <motion.div
                                key={investment._id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-surface/30 backdrop-blur-xl rounded-2xl p-6 border border-white/10 hover:border-primary/30 transition-all"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-xl font-bold text-white mb-1">{investment.fund.name}</h3>
                                        <p className="text-sm text-gray-400">{investment.units} units</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => navigate(`/analysis/${investment.fund._id}`)}
                                            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-primary transition-colors"
                                        >
                                            View Details
                                            <ArrowUpRight size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleSellClick(investment)}
                                            className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-sm text-red-400 font-semibold transition-colors border border-red-500/20"
                                        >
                                            Sell
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Invested</p>
                                        <p className="text-lg font-semibold text-white">₹{investment.investedAmount.toLocaleString()}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Current Value</p>
                                        <p className="text-lg font-semibold text-white">₹{investment.currentValue.toLocaleString()}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Returns</p>
                                        <p className={`text-lg font-semibold ${investment.returns >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                            {investment.returns >= 0 ? '+' : ''}₹{investment.returns.toLocaleString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Returns %</p>
                                        <p className={`text-lg font-semibold ${investment.returnsPercentage >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                            {investment.returnsPercentage >= 0 ? '+' : ''}{investment.returnsPercentage}%
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Current NAV</p>
                                        <p className="text-lg font-semibold text-white">₹{investment.currentNAV}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* Stock Holdings */}
            <div className="mb-12">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                    <BarChart2 size={24} className="text-emerald-400" /> Stock Holdings
                </h2>
                {stockHoldings.length === 0 ? (
                    <div className="bg-surface/30 backdrop-blur-xl rounded-2xl p-10 border border-white/10 text-center">
                        <p className="text-gray-400 mb-4">No stock holdings yet. Buy stocks from the Markets page.</p>
                        <button onClick={() => navigate('/markets')} className="px-6 py-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl text-sm font-semibold hover:bg-emerald-500/30 transition-colors">
                            Go to Markets
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {stockHoldings.map((h, index) => {
                            const isUp = h.pnl >= 0;
                            return (
                                <motion.div
                                    key={h.stock._id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.07 }}
                                    className="bg-surface/30 backdrop-blur-xl rounded-2xl p-5 border border-white/10 hover:border-emerald-500/30 transition-all"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h3 className="text-lg font-extrabold text-white font-mono">{h.stock.symbol}</h3>
                                            <p className="text-sm text-gray-400 truncate max-w-xs">{h.stock.name}</p>
                                            <span className="text-xs text-gray-500">{h.stock.exchange} · {h.quantity} qty</span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xl font-bold text-white">₹{h.currentPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                                            <p className={`text-sm font-semibold flex items-center justify-end gap-1 ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                                                {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                                {isUp ? '+' : ''}₹{h.pnl?.toFixed(2)} ({isUp ? '+' : ''}{h.pnlPercent?.toFixed(2)}%)
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="bg-white/5 rounded-xl p-3">
                                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Avg Buy</p>
                                            <p className="text-sm font-semibold text-white">₹{h.avgBuyPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                        <div className="bg-white/5 rounded-xl p-3">
                                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Invested</p>
                                            <p className="text-sm font-semibold text-white">₹{h.investedValue?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                        <div className="bg-white/5 rounded-xl p-3">
                                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Current</p>
                                            <p className="text-sm font-semibold text-white">₹{h.currentValue?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex justify-end gap-2">
                                        <button
                                            onClick={() => navigate(`/markets/${h.stock.symbol}`)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-gray-300 transition-colors"
                                        >
                                            View Chart <ArrowUpRight size={12} />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Recent Transactions */}
            <div>
                <h2 className="text-2xl font-bold text-white mb-6">Recent Transactions</h2>
                {transactions.length === 0 ? (
                    <div className="bg-surface/30 backdrop-blur-xl rounded-2xl p-8 border border-white/10 text-center">
                        <p className="text-gray-400">No transactions yet</p>
                    </div>
                ) : (
                    <div className="bg-surface/30 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-white/5">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Type</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Fund</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Amount</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {transactions.slice(0, 10).map((transaction) => (
                                        <tr key={transaction._id} className="hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                                {new Date(transaction.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${transaction.type === 'buy' ? 'bg-green-500/20 text-green-400' :
                                                    transaction.type === 'sell' ? 'bg-red-500/20 text-red-400' :
                                                        'bg-blue-500/20 text-blue-400'
                                                    }`}>
                                                    {transaction.type.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-white">
                                                {transaction.fund?.name || 'Wallet'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-white">
                                                ₹{transaction.amount.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${transaction.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                                                    transaction.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                                        'bg-red-500/20 text-red-400'
                                                    }`}>
                                                    {transaction.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Deposit Modal */}
            {showDepositModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-surface/95 backdrop-blur-xl border border-white/10 rounded-3xl p-8 w-full max-w-md"
                    >
                        <h3 className="text-2xl font-bold text-white mb-6">Add Money to Wallet</h3>
                        <form onSubmit={handleDeposit}>
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-300 mb-2">Amount (₹)</label>
                                <input
                                    type="number"
                                    value={depositAmount}
                                    onChange={(e) => setDepositAmount(e.target.value)}
                                    min="100"
                                    required
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 transition-colors"
                                    placeholder="Enter amount (min ₹100)"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowDepositModal(false)}
                                    className="flex-1 px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-white font-semibold transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-3 bg-gradient-to-r from-primary to-cyan-400 rounded-xl text-white font-semibold hover:shadow-lg hover:shadow-primary/50 transition-all"
                                >
                                    Add Money
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default Portfolio;
