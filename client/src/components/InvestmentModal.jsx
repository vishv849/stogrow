import React, { useState } from 'react';
import { X, TrendingUp, AlertCircle } from 'lucide-react';
import api from '../api';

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

            const response = await api.post('/investments/buy', {
                fundId: fund._id,
                amount: parseFloat(amount)
            });

            // Update user in localStorage
            const userResponse = await api.get('/auth/me');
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white border border-gray-200 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-1">Invest Now</h2>
                        <p className="text-gray-500 text-sm font-medium">{fund?.name}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Fund Info */}
                <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-500 text-sm font-semibold">Current NAV</span>
                        <span className="text-gray-900 font-bold">₹{fund?.nav?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-500 text-sm font-semibold">1Y Returns</span>
                        <span className={`font-bold ${fund?.returns?.oneYear >= 0 ? 'text-primary' : 'text-red-500'}`}>
                            {fund?.returns?.oneYear?.toFixed(2)}%
                        </span>
                    </div>
                </div>

                {/* Amount Input */}
                <div className="mb-6">
                    <label className="block text-sm font-bold text-gray-600 mb-2">Investment Amount</label>
                    <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Enter amount (min ₹100)"
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 pl-8 py-3 text-gray-900 font-bold placeholder-gray-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                            min="100"
                        />
                    </div>
                    {amount && parseFloat(amount) >= 100 && (
                        <div className="mt-3 p-3 bg-primary/10 border border-primary/20 rounded-lg">
                            <div className="flex items-center gap-2 text-primary text-sm font-bold">
                                <TrendingUp size={16} />
                                <span>You will get <strong>{units}</strong> units</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-500 text-sm font-semibold">
                        <AlertCircle size={16} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-gray-700 font-bold transition-colors border border-gray-200"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleInvest}
                        disabled={!amount || parseFloat(amount) < 100 || loading}
                        className="flex-1 px-4 py-3 bg-primary hover:bg-[#00b386] rounded-xl text-white font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-primary/20"
                    >
                        {loading ? 'Processing...' : 'Invest Now'}
                    </button>
                </div>

                {/* Info */}
                <p className="text-xs text-gray-500 font-medium text-center mt-4">
                    Amount will be deducted from your wallet balance
                </p>
            </div>
        </div>
    );
};

export default InvestmentModal;
