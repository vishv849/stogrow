import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { motion } from 'framer-motion';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import AssetAllocationChart from '../components/AssetAllocationChart';
import InvestmentModal from '../components/InvestmentModal';
import { ArrowLeft, TrendingUp, AlertTriangle, Wallet } from 'lucide-react';

const FundAnalysis = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [fund, setFund] = useState(null);
    const [loading, setLoading] = useState(true);
    const [investmentAmount, setInvestmentAmount] = useState(10000);
    const [investmentYears, setInvestmentYears] = useState(5);
    const [isInvestModalOpen, setIsInvestModalOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        const user = localStorage.getItem('user');
        if (user) {
            setCurrentUser(JSON.parse(user));
        }
    }, []);

    useEffect(() => {
        const fetchFund = async () => {
            try {
                const res = await api.get(`/api/funds/${id}`);
                setFund(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchFund();
    }, [id]);

    const handleInvestmentSuccess = (data) => {
        // Update current user with new wallet balance
        const updatedUser = JSON.parse(localStorage.getItem('user'));
        setCurrentUser(updatedUser);
        // Optionally navigate to portfolio
        setTimeout(() => {
            navigate('/portfolio');
        }, 1500);
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        </div>
    );

    if (!fund) return <div className="text-center text-gray-500 mt-20 font-medium">Fund not found</div>;

    // Simulate future growth based on generic return assumption (e.g., 12%)
    const projectedData = [];
    let currentValue = investmentAmount;
    const rate = 12; // Assuming 12% CAGR
    for (let i = 0; i <= investmentYears; i++) {
        projectedData.push({ year: `Year ${i}`, value: Math.round(currentValue) });
        currentValue = currentValue * (1 + rate / 100);
    }

    return (
        <div className="p-8 pb-20 max-w-7xl mx-auto">
            <Link to="/" className="inline-flex items-center text-gray-500 hover:text-primary mb-8 transition-colors font-medium">
                <ArrowLeft size={20} className="mr-2" /> Back to Dashboard
            </Link>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
                {/* Left Column: Details */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h1 className="text-3xl font-black text-gray-900 mb-2">{fund.name}</h1>
                                <p className="text-gray-500 font-medium">{fund.fund_manager} • {fund.risk_category}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-500 uppercase tracking-wider font-bold">NAV</p>
                                <p className="text-4xl font-mono text-primary font-black">₹{fund.nav}</p>
                            </div>
                        </div>
                        <p className="text-gray-600 leading-relaxed max-w-2xl">{fund.description}</p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8">
                            <Stat label="AUM (Cr)" value={`₹${fund.aum}`} />
                            <Stat label="Expense Ratio" value={`${fund.expense_ratio}%`} />
                            <Stat label="P/E Ratio" value={fund.pe_ratio} />
                            <Stat label="Sharpe Ratio" value={fund.sharpe_ratio} />
                        </div>

                        {/* Invest Now Button */}
                        <div className="mt-8 pt-6 border-t border-gray-100">
                            {currentUser ? (
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200">
                                        <Wallet size={20} className="text-primary" />
                                        <div>
                                            <p className="text-xs text-gray-500 font-bold">Wallet Balance</p>
                                            <p className="text-lg font-bold text-gray-900">₹{currentUser.wallet?.balance?.toLocaleString() || 0}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setIsInvestModalOpen(true)}
                                        className="px-8 py-3 bg-primary hover:bg-[#00b386] rounded-xl text-white font-bold transition-all shadow-md shadow-primary/20"
                                    >
                                        Invest Now
                                    </button>
                                </div>
                            ) : (
                                <div className="text-center p-6 bg-yellow-50 border border-yellow-200 rounded-xl">
                                    <p className="text-yellow-600 mb-3 font-semibold">Please sign in to start investing</p>
                                    <Link
                                        to="/"
                                        className="inline-block px-6 py-2 bg-white border border-yellow-300 hover:bg-yellow-100 rounded-lg text-yellow-700 transition-colors font-bold"
                                    >
                                        Go to Home
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Historical Performance Chart */}
                    <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <TrendingUp className="text-primary" /> Performance History
                        </h2>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={fund.historical_nav}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                                    <XAxis
                                        dataKey="date"
                                        tickFormatter={(date) => new Date(date).toLocaleDateString(undefined, { month: 'short', year: '2-digit' })}
                                        stroke="#9ca3af"
                                        tick={{ fill: '#6b7280', fontSize: 12 }}
                                    />
                                    <YAxis stroke="#9ca3af" tick={{ fill: '#6b7280', fontSize: 12 }} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #f3f4f6', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                        itemStyle={{ color: '#00d09c', fontWeight: 'bold' }}
                                        labelStyle={{ color: '#6b7280' }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="value"
                                        stroke="#00d09c"
                                        strokeWidth={3}
                                        dot={{ fill: '#ffffff', stroke: '#00d09c', strokeWidth: 2, r: 4 }}
                                        activeDot={{ r: 6, fill: '#00d09c' }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Holdings Table */}
                    <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Top Holdings</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-600">
                                <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-3">Asset</th>
                                        <th className="px-6 py-3">Sector</th>
                                        <th className="px-6 py-3 text-right">Allocation</th>
                                        <th className="px-6 py-3 text-right">1Y Return</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {fund.top_holdings.map((holding, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-900">{holding.name}</td>
                                            <td className="px-6 py-4 font-medium">{holding.sector}</td>
                                            <td className="px-6 py-4 text-right font-bold text-gray-900">{holding.allocation_percentage}%</td>
                                            <td className="px-6 py-4 text-right font-bold text-primary">+{holding.returns_1y}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Column: Asset Allocation & Calculator */}
                <div className="space-y-8">
                    {/* Allocation Chart */}
                    <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Asset Allocation</h2>
                        <AssetAllocationChart data={fund.asset_allocation} />
                        <div className="mt-6 space-y-3">
                            {fund.asset_allocation.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-2">
                                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></span>
                                        <span className="text-gray-600 font-medium">{item.category}</span>
                                    </div>
                                    <span className="font-bold text-gray-900">{item.percentage}%</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Future Value Calculator */}
                    <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Project Future Value</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Investment Amount (₹)</label>
                                <input
                                    type="number"
                                    value={investmentAmount}
                                    onChange={(e) => setInvestmentAmount(Number(e.target.value))}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-gray-900 font-semibold focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Duration (Years): {investmentYears}</label>
                                <input
                                    type="range"
                                    min="1"
                                    max="30"
                                    value={investmentYears}
                                    onChange={(e) => setInvestmentYears(Number(e.target.value))}
                                    className="w-full accent-primary h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>

                            <div className="pt-4 mt-4 border-t border-gray-100">
                                <p className="text-sm text-gray-500 font-semibold">Projected Value (@12%)</p>
                                <p className="text-3xl font-black text-primary mt-1 font-mono">
                                    ₹{Math.round(currentValue).toLocaleString()}
                                </p>
                            </div>

                            <div className="h-[100px] w-full mt-4 opacity-50">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={projectedData}>
                                        <Line type="monotone" dataKey="value" stroke="#00d09c" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Investment Modal */}
            <InvestmentModal
                isOpen={isInvestModalOpen}
                onClose={() => setIsInvestModalOpen(false)}
                fund={fund}
                onSuccess={handleInvestmentSuccess}
            />
        </div>
    );
};

const Stat = ({ label, value }) => (
    <div>
        <span className="block text-xs text-gray-500 uppercase tracking-wide mb-1 font-bold">{label}</span>
        <span className="text-lg font-bold text-gray-900">{value}</span>
    </div>
);

export default FundAnalysis;
