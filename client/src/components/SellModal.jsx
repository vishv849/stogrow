import React, { useState } from 'react';
import { X, TrendingDown, AlertCircle, Info } from 'lucide-react';
import api from '../api';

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

            const response = await api.post('/investments/sell', {
                investmentId: investment._id,
                units: parseFloat(units)
            });

            // Update user in localStorage
            const userResponse = await api.get('/auth/me');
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white border border-gray-200 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-1">Sell Units</h2>
                        <p className="text-gray-500 text-sm font-medium">{investment.fund?.name}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Investment Info */}
                <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100 space-y-2">
                    <div className="flex justify-between items-center">
                        <span className="text-gray-500 text-sm font-semibold">Your Units</span>
                        <span className="text-gray-900 font-bold">{maxUnits.toFixed(4)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-500 text-sm font-semibold">Current NAV</span>
                        <span className="text-gray-900 font-bold">₹{currentNAV.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-500 text-sm font-semibold">Current Value</span>
                        <span className="text-gray-900 font-bold">₹{investment.currentValue?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                        <span className="text-gray-500 text-sm font-semibold">Your Returns</span>
                        <span className={`font-bold ${investment.returns >= 0 ? 'text-primary' : 'text-red-500'}`}>
                            ₹{investment.returns?.toLocaleString()} ({investment.returnsPercentage?.toFixed(2)}%)
                        </span>
                    </div>
                </div>

                {/* Units Input */}
                <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-bold text-gray-600">Units to Sell</label>
                        <button
                            onClick={handleSellAll}
                            className="text-xs text-primary hover:text-[#00b386] transition-colors font-bold"
                        >
                            Sell All
                        </button>
                    </div>
                    <input
                        type="number"
                        value={units}
                        onChange={(e) => setUnits(e.target.value)}
                        placeholder={`Max ${maxUnits.toFixed(4)} units`}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-bold placeholder-gray-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                        max={maxUnits}
                        step="0.0001"
                    />
                    {units && parseFloat(units) > 0 && parseFloat(units) <= maxUnits && (
                        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex items-center gap-2 text-green-600 text-sm font-bold">
                                <TrendingDown size={16} />
                                <span>You will receive <strong>₹{sellAmount}</strong> in your wallet</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Warning */}
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2 text-yellow-600 text-xs font-medium">
                    <Info size={16} className="flex-shrink-0 mt-0.5" />
                    <span>Selling will realize your gains/losses. The amount will be credited to your wallet immediately.</span>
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
                        onClick={handleSell}
                        disabled={!units || parseFloat(units) <= 0 || parseFloat(units) > maxUnits || loading}
                        className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 rounded-xl text-white font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-red-500/20"
                    >
                        {loading ? 'Processing...' : 'Sell Units'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SellModal;
