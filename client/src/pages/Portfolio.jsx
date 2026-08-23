import React, { useState, useEffect } from 'react';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Wallet, Plus, ArrowUpRight, DollarSign, BarChart2, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SellModal from '../components/SellModal';
import PayPalDepositModal from '../components/PayPalDepositModal';

const Portfolio = ({ onUserUpdate }) => {
    const [portfolio, setPortfolio] = useState([]);
    const [stockHoldings, setStockHoldings] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showDepositModal, setShowDepositModal] = useState(false);
    const [showSellModal, setShowSellModal] = useState(false);
    const [selectedInvestment, setSelectedInvestment] = useState(null);
    const [showWelcomeToast, setShowWelcomeToast] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        if (!token) {
            navigate('/dashboard');
            return;
        }
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        fetchPortfolio();
        fetchTransactions();
        fetchStockHoldings();

        // Show welcome toast once per browser session if user has ≥ ₹10,000 (auto-granted on login)
        const alreadyShown = sessionStorage.getItem('welcomeShown');
        if (!alreadyShown && parsedUser?.wallet?.balance >= 10000) {
            setShowWelcomeToast(true);
            sessionStorage.setItem('welcomeShown', '1');
            setTimeout(() => setShowWelcomeToast(false), 6000);
        }
    }, []);

    const fetchPortfolio = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await api.get('/api/investments/portfolio', {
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
            const response = await api.get('/api/investments/transactions', {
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
            const response = await api.get('/api/orders/holdings', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStockHoldings(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleDepositSuccess = (data) => {
        const updatedUser = { ...user, wallet: data.wallet };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        if (onUserUpdate) onUserUpdate();
        fetchTransactions();
        setShowDepositModal(false);
    };

    const handleSellSuccess = () => {
        const updatedUser = JSON.parse(localStorage.getItem('user'));
        setUser(updatedUser);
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
                <h1 className="text-4xl font-black text-gray-900 mb-2">My Portfolio</h1>
                <p className="text-gray-500 font-medium">Track your investments and manage your funds</p>
            </header>

            {/* ── Welcome Toast (shown once per session after login) ── */}
            <AnimatePresence>
                {showWelcomeToast && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        className="mb-6 flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl shadow-sm"
                    >
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                            <Sparkles size={20} className="text-emerald-600" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-black text-emerald-800">🎉 ₹10,000 free credits are in your wallet!</p>
                            <p className="text-xs text-emerald-600 mt-0.5">Start investing in stocks and mutual funds right now.</p>
                        </div>
                        <button
                            onClick={() => setShowWelcomeToast(false)}
                            className="text-emerald-400 hover:text-emerald-600 font-bold text-lg leading-none transition-colors"
                        >
                            ×
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Portfolio Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <Wallet size={24} className="text-primary" />
                        <p className="text-sm text-gray-500 uppercase tracking-wide font-bold">Wallet Balance</p>
                    </div>
                    <p className="text-4xl font-bold text-gray-900 mt-2">
                        ₹{user?.wallet?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0.00'}
                    </p>
                    <button
                        onClick={() => setShowDepositModal(true)}
                        className="mt-5 flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 rounded-xl text-primary text-sm font-bold transition-colors w-max"
                    >
                        <Plus size={16} />
                        Add Money
                    </button>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <DollarSign size={24} className="text-blue-500" />
                        <p className="text-sm text-gray-500 uppercase tracking-wide font-bold">Invested</p>
                    </div>
                    <p className="text-4xl font-bold text-gray-900 mt-2">₹{totalInvested.toLocaleString()}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <TrendingUp size={24} className="text-primary" />
                        <p className="text-sm text-gray-500 uppercase tracking-wide font-bold">Current Value</p>
                    </div>
                    <p className="text-4xl font-bold text-gray-900 mt-2">₹{currentValue.toLocaleString()}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
                >
                    <div className="flex items-center gap-3 mb-2">
                        {totalReturns >= 0
                            ? <TrendingUp size={24} className="text-primary" />
                            : <TrendingDown size={24} className="text-red-500" />}
                        <p className="text-sm text-gray-500 uppercase tracking-wide font-bold">Total Returns</p>
                    </div>
                    <p className={`text-4xl font-bold mt-2 ${totalReturns >= 0 ? 'text-primary' : 'text-red-500'}`}>
                        {totalReturns >= 0 ? '+' : ''}₹{totalReturns.toLocaleString()}
                    </p>
                    <p className={`text-sm font-bold mt-1 ${totalReturns >= 0 ? 'text-primary' : 'text-red-500'}`}>
                        {totalReturns >= 0 ? '+' : ''}{returnsPercentage}%
                    </p>
                </motion.div>
            </div>

            {/* Fund Holdings */}
            <div className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Holdings</h2>
                {portfolio.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 border border-gray-200 shadow-sm text-center">
                        <p className="text-gray-500 mb-4 font-medium">You haven't invested in any funds yet</p>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="px-6 py-3 bg-primary hover:bg-[#00b386] rounded-xl text-white font-bold transition-colors shadow-md"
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
                                className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:border-primary/50 transition-all hover:shadow-md"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-1">{investment.fund.name}</h3>
                                        <p className="text-sm text-gray-500 font-semibold">{investment.units} units</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => navigate(`/analysis/${investment.fund._id}`)}
                                            className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-xl text-sm text-primary font-bold transition-colors border border-gray-200"
                                        >
                                            View Details <ArrowUpRight size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleSellClick(investment)}
                                            className="px-4 py-2 bg-red-50 hover:bg-red-100 rounded-xl text-sm text-red-500 font-bold transition-colors border border-red-100"
                                        >
                                            Sell
                                        </button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                    {[
                                        { label: 'Invested', value: `₹${investment.investedAmount.toLocaleString()}`, color: 'text-gray-900' },
                                        { label: 'Current Value', value: `₹${investment.currentValue.toLocaleString()}`, color: 'text-gray-900' },
                                        { label: 'Returns', value: `${investment.returns >= 0 ? '+' : ''}₹${investment.returns.toLocaleString()}`, color: investment.returns >= 0 ? 'text-primary' : 'text-red-500' },
                                        { label: 'Returns %', value: `${investment.returnsPercentage >= 0 ? '+' : ''}${investment.returnsPercentage}%`, color: investment.returnsPercentage >= 0 ? 'text-primary' : 'text-red-500' },
                                        { label: 'Current NAV', value: `₹${investment.currentNAV}`, color: 'text-gray-900' },
                                    ].map(({ label, value, color }) => (
                                        <div key={label}>
                                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1 font-bold">{label}</p>
                                            <p className={`text-lg font-bold ${color}`}>{value}</p>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* Stock Holdings */}
            <div className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <BarChart2 size={24} className="text-primary" /> Stock Holdings
                </h2>
                {stockHoldings.length === 0 ? (
                    <div className="bg-white rounded-2xl p-10 border border-gray-200 shadow-sm text-center">
                        <p className="text-gray-500 mb-4 font-medium">No stock holdings yet. Buy stocks from the Markets page.</p>
                        <button onClick={() => navigate('/markets')} className="px-6 py-2.5 bg-primary/10 text-primary rounded-xl text-sm font-bold hover:bg-primary/20 transition-colors">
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
                                    className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:border-primary/30 transition-all"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-lg font-black text-gray-900 font-mono">{h.stock.symbol}</h3>
                                            <p className="text-sm text-gray-500 truncate max-w-xs">{h.stock.name}</p>
                                            <span className="text-xs font-semibold text-gray-600 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-md mt-1 inline-block">
                                                {h.stock.exchange} · {h.quantity} qty
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xl font-bold text-gray-900">₹{h.currentPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                                            <p className={`text-sm font-bold flex items-center justify-end gap-1 ${isUp ? 'text-primary' : 'text-red-500'}`}>
                                                {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                                {isUp ? '+' : ''}₹{h.pnl?.toFixed(2)} ({isUp ? '+' : ''}{h.pnlPercent?.toFixed(2)}%)
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1 font-semibold">Avg Buy</p>
                                            <p className="text-sm font-bold text-gray-900">₹{h.avgBuyPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1 font-semibold">Invested</p>
                                            <p className="text-sm font-bold text-gray-900">₹{h.investedValue?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1 font-semibold">Current</p>
                                            <p className="text-sm font-bold text-gray-900">₹{h.currentValue?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                    </div>
                                    <div className="mt-4 flex justify-end">
                                        <button
                                            onClick={() => navigate(`/markets/${h.stock.symbol}`)}
                                            className="flex items-center gap-1.5 px-4 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-xs text-gray-700 font-bold transition-colors"
                                        >
                                            View Chart <ArrowUpRight size={14} />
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
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Transactions</h2>
                {transactions.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm text-center">
                        <p className="text-gray-500 font-medium">No transactions yet</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Description</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {transactions.slice(0, 10).map((tx) => (
                                        <tr key={tx._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                                                {new Date(tx.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                    tx.type === 'buy' ? 'bg-primary/10 text-primary' :
                                                    tx.type === 'sell' ? 'bg-red-50 text-red-500' :
                                                    'bg-blue-50 text-blue-600'
                                                }`}>
                                                    {tx.type.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 font-semibold max-w-xs truncate">
                                                {tx.description || tx.fund?.name || 'Wallet'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                                ₹{tx.amount.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                    tx.status === 'completed' ? 'bg-primary/10 text-primary' :
                                                    tx.status === 'pending' ? 'bg-yellow-50 text-yellow-600' :
                                                    'bg-red-50 text-red-500'
                                                }`}>
                                                    {tx.status}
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

            {/* PayPal Deposit Modal */}
            {showDepositModal && (
                <PayPalDepositModal
                    onClose={() => setShowDepositModal(false)}
                    onSuccess={handleDepositSuccess}
                />
            )}

            {/* Sell Modal */}
            {showSellModal && (
                <SellModal
                    investment={selectedInvestment}
                    onClose={() => {
                        setShowSellModal(false);
                        setSelectedInvestment(null);
                    }}
                    onSuccess={handleSellSuccess}
                />
            )}
        </div>
    );
};

export default Portfolio;