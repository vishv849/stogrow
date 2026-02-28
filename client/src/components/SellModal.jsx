import React, { useState } from 'react';
import { X, TrendingDown, AlertCircle, Info } from 'lucide-react';
import axios from 'axios';

const SellModal = ({ isOpen, onClose, investment, onSuccess }) => {
    const [units, setUnits] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen || !investment) return null;

    const currentNAV = investment.fund?.nav || investment.currentNAV;
    const sellAmount = units ? (parseFloat(units) * currentNAV).toFixed(2) : '0';
    const maxUnits = investment.units;

    const handleSell = async () => {
        try {
            setLoading(true);
            setError('');

            const token = localStorage.getItem('token');
            if (!token) {
                setError('Please login to sell');
                return;
            }

            const response = await axios.post(
                'http://localhost:5000/api/investments/sell',
                {
                    investmentId: investment._id,
                    units: parseFloat(units)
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
            setUnits('');
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Sell failed');
        } finally {
            setLoading(false);
        }
    };

    const handleSellAll = () => {
        setUnits(maxUnits.toString());
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="bg-surface border border-white/10 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-1">Sell Units</h2>
                        <p className="text-gray-400 text-sm">{investment.fund?.name}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Investment Info */}
                <div className="bg-white/5 rounded-xl p-4 mb-6 border border-white/5 space-y-2">
                    <div className="flex justify-between items-center">
                        <span className="text-gray-400 text-sm">Your Units</span>
                        <span className="text-white font-semibold">{maxUnits.toFixed(4)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-400 text-sm">Current NAV</span>
                        <span className="text-white font-semibold">₹{currentNAV.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-400 text-sm">Current Value</span>
                        <span className="text-white font-semibold">₹{investment.currentValue?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-white/10">
                        <span className="text-gray-400 text-sm">Your Returns</span>
                        <span className={`font-semibold ${investment.returns >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            ₹{investment.returns?.toLocaleString()} ({investment.returnsPercentage?.toFixed(2)}%)
                        </span>
                    </div>
                </div>

                {/* Units Input */}
                <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm text-gray-400">Units to Sell</label>
                        <button
                            onClick={handleSellAll}
                            className="text-xs text-primary hover:text-cyan-400 transition-colors"
                        >
                            Sell All
                        </button>
                    </div>
                    <input
                        type="number"
                        value={units}
                        onChange={(e) => setUnits(e.target.value)}
                        placeholder={`Max ${maxUnits.toFixed(4)} units`}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-colors"
                        max={maxUnits}
                        step="0.0001"
                    />
                    {units && parseFloat(units) > 0 && parseFloat(units) <= maxUnits && (
                        <div className="mt-3 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                            <div className="flex items-center gap-2 text-green-400 text-sm">
                                <TrendingDown size={16} />
                                <span>You will receive <strong>₹{sellAmount}</strong> in your wallet</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Warning */}
                <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg flex items-start gap-2 text-yellow-400 text-xs">
                    <Info size={16} className="flex-shrink-0 mt-0.5" />
                    <span>Selling will realize your gains/losses. The amount will be credited to your wallet immediately.</span>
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
                        onClick={handleSell}
                        disabled={!units || parseFloat(units) <= 0 || parseFloat(units) > maxUnits || loading}
                        className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-500/90 hover:to-orange-500/90 rounded-xl text-white font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Processing...' : 'Sell Units'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SellModal;
