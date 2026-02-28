import React, { useState } from 'react';
import { X, TrendingUp, AlertCircle } from 'lucide-react';
import axios from 'axios';

const InvestmentModal = ({ isOpen, onClose, fund, onSuccess }) => {
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const units = amount && fund ? (parseFloat(amount) / fund.nav).toFixed(4) : '0';

    const handleInvest = async () => {
        try {
            setLoading(true);
            setError('');

            const token = localStorage.getItem('token');
            if (!token) {
                setError('Please login to invest');
                return;
            }

            const response = await axios.post(
                'http://localhost:5000/api/investments/buy',
                {
                    fundId: fund._id,
                    amount: parseFloat(amount)
                },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            // Update user in localStorage
            const userResponse = await axios.get('http://localhost:5000/api/auth/me', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            localStorage.setItem('user', JSON.stringify(userResponse.data));

            onSuccess(response.data);
            setAmount('');
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Investment failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="bg-surface border border-white/10 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-1">Invest Now</h2>
                        <p className="text-gray-400 text-sm">{fund?.name}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Fund Info */}
                <div className="bg-white/5 rounded-xl p-4 mb-6 border border-white/5">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-400 text-sm">Current NAV</span>
                        <span className="text-white font-semibold">₹{fund?.nav?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-400 text-sm">1Y Returns</span>
                        <span className={`font-semibold ${fund?.returns?.oneYear >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {fund?.returns?.oneYear?.toFixed(2)}%
                        </span>
                    </div>
                </div>

                {/* Amount Input */}
                <div className="mb-6">
                    <label className="block text-sm text-gray-400 mb-2">Investment Amount</label>
                    <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Enter amount (min ₹100)"
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 pl-8 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-colors"
                            min="100"
                        />
                    </div>
                    {amount && parseFloat(amount) >= 100 && (
                        <div className="mt-3 p-3 bg-primary/10 border border-primary/20 rounded-lg">
                            <div className="flex items-center gap-2 text-primary text-sm">
                                <TrendingUp size={16} />
                                <span>You will get <strong>{units}</strong> units</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-sm">
                        <AlertCircle size={16} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-colors border border-white/10"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleInvest}
                        disabled={!amount || parseFloat(amount) < 100 || loading}
                        className="flex-1 px-4 py-3 bg-gradient-to-r from-primary to-cyan-400 hover:from-primary/90 hover:to-cyan-400/90 rounded-xl text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Processing...' : 'Invest Now'}
                    </button>
                </div>

                {/* Info */}
                <p className="text-xs text-gray-500 text-center mt-4">
                    Amount will be deducted from your wallet balance
                </p>
            </div>
        </div>
    );
};

export default InvestmentModal;
