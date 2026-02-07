import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import AssetAllocationChart from '../components/AssetAllocationChart';
import { ArrowLeft, TrendingUp, AlertTriangle } from 'lucide-react';

const FundAnalysis = () => {
    const { id } = useParams();
    const [fund, setFund] = useState(null);
    const [loading, setLoading] = useState(true);
    const [investmentAmount, setInvestmentAmount] = useState(10000);
    const [investmentYears, setInvestmentYears] = useState(5);

    useEffect(() => {
        const fetchFund = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/funds/${id}`);
                setFund(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchFund();
    }, [id]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    if (!fund) return <div className="text-center text-white mt-20">Fund not found</div>;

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
            <Link to="/" className="inline-flex items-center text-gray-400 hover:text-primary mb-8 transition-colors">
                <ArrowLeft size={20} className="mr-2" /> Back to Dashboard
            </Link>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
                {/* Left Column: Details */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-surface/30 backdrop-blur-md rounded-3xl p-8 border border-white/5">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h1 className="text-3xl font-bold text-white mb-2">{fund.name}</h1>
                                <p className="text-gray-400">{fund.fund_manager} • {fund.risk_category}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-400 uppercase tracking-wider">NAV</p>
                                <p className="text-4xl font-mono text-primary">₹{fund.nav}</p>
                            </div>
                        </div>
                        <p className="text-gray-300 leading-relaxed max-w-2xl">{fund.description}</p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8">
                            <Stat label="AUM (Cr)" value={`₹${fund.aum}`} />
                            <Stat label="Expense Ratio" value={`${fund.expense_ratio}%`} />
                            <Stat label="P/E Ratio" value={fund.pe_ratio} />
                            <Stat label="Sharpe Ratio" value={fund.sharpe_ratio} />
                        </div>
                    </div>

                    {/* Historical Performance Chart */}
                    <div className="bg-surface/30 backdrop-blur-md rounded-3xl p-8 border border-white/5">
                        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <TrendingUp className="text-primary" /> Performance History
                        </h2>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={fund.historical_nav}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                    <XAxis
                                        dataKey="date"
                                        tickFormatter={(date) => new Date(date).toLocaleDateString(undefined, { month: 'short', year: '2-digit' })}
                                        stroke="#666"
                                    />
                                    <YAxis stroke="#666" />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1F2833', border: '1px solid #333' }}
                                        itemStyle={{ color: '#primary' }}
                                        labelBlock={{ color: '#fff' }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="value"
                                        stroke="#66FCF1"
                                        strokeWidth={3}
                                        dot={{ fill: '#0B0C10', stroke: '#66FCF1', strokeWidth: 2, r: 4 }}
                                        activeDot={{ r: 8 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Holdings Table */}
                    <div className="bg-surface/30 backdrop-blur-md rounded-3xl p-8 border border-white/5">
                        <h2 className="text-xl font-bold text-white mb-6">Top Holdings</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-400">
                                <thead className="bg-white/5 text-gray-200 uppercase">
                                    <tr>
                                        <th className="px-6 py-3 font-medium">Asset</th>
                                        <th className="px-6 py-3 font-medium">Sector</th>
                                        <th className="px-6 py-3 font-medium text-right">Allocation</th>
                                        <th className="px-6 py-3 font-medium text-right">1Y Return</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {fund.top_holdings.map((holding, idx) => (
                                        <tr key={idx} className="hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4 font-medium text-white">{holding.name}</td>
                                            <td className="px-6 py-4">{holding.sector}</td>
                                            <td className="px-6 py-4 text-right text-white">{holding.allocation_percentage}%</td>
                                            <td className="px-6 py-4 text-right text-green-400">+{holding.returns_1y}%</td>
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
                    <div className="bg-surface/30 backdrop-blur-md rounded-3xl p-8 border border-white/5">
                        <h2 className="text-xl font-bold text-white mb-6">Asset Allocation</h2>
                        <AssetAllocationChart data={fund.asset_allocation} />
                        <div className="mt-6 space-y-3">
                            {fund.asset_allocation.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-2">
                                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></span>
                                        <span className="text-gray-300">{item.category}</span>
                                    </div>
                                    <span className="font-semibold text-white">{item.percentage}%</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Future Value Calculator */}
                    <div className="bg-gradient-to-br from-surface/60 to-surface/20 backdrop-blur-md rounded-3xl p-8 border border-white/5">
                        <h2 className="text-xl font-bold text-white mb-4">Project Future Value</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Investment Amount (₹)</label>
                                <input
                                    type="number"
                                    value={investmentAmount}
                                    onChange={(e) => setInvestmentAmount(Number(e.target.value))}
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Duration (Years): {investmentYears}</label>
                                <input
                                    type="range"
                                    min="1"
                                    max="30"
                                    value={investmentYears}
                                    onChange={(e) => setInvestmentYears(Number(e.target.value))}
                                    className="w-full accent-primary h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>

                            <div className="pt-4 mt-4 border-t border-white/10">
                                <p className="text-sm text-gray-400">Projected Value (@12%)</p>
                                <p className="text-3xl font-bold text-primary mt-1">
                                    ₹{Math.round(currentValue).toLocaleString()}
                                </p>
                            </div>

                            <div className="h-[100px] w-full mt-4 opacity-50">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={projectedData}>
                                        <Line type="monotone" dataKey="value" stroke="#66FCF1" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

const Stat = ({ label, value }) => (
    <div>
        <span className="block text-xs text-gray-500 uppercase tracking-wide mb-1">{label}</span>
        <span className="text-lg font-semibold text-white">{value}</span>
    </div>
);

export default FundAnalysis;
