import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, TrendingDown, ChevronDown, Info, Wallet } from 'lucide-react';

const PRODUCT_TYPES = [
    { value: 'CNC', label: 'CNC', desc: 'Delivery (Hold overnight)' },
    { value: 'MIS', label: 'MIS', desc: 'Intraday (Auto-square off)' },
    { value: 'NRML', label: 'NRML', desc: 'Normal (For F&O)' },
];

const ORDER_TYPES = [
    { value: 'market', label: 'Market', desc: 'Execute at current market price' },
    { value: 'limit', label: 'Limit', desc: 'Execute at your specified price' },
    { value: 'sl', label: 'SL', desc: 'Stop Loss with limit price' },
    { value: 'sl-m', label: 'SL-M', desc: 'Stop Loss at market price' },
];

const OrderModal = ({ stock, defaultSide = 'buy', onClose, onSuccess }) => {
    const [side, setSide] = useState(defaultSide);
    const [orderType, setOrderType] = useState('market');
    const [productType, setProductType] = useState(stock?.type === 'futures' || stock?.type === 'options' ? 'NRML' : 'CNC');
    const [quantity, setQuantity] = useState(stock?.lotSize || 1);
    const [price, setPrice] = useState(stock?.currentPrice || '');
    const [triggerPrice, setTriggerPrice] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [walletBalance, setWalletBalance] = useState(0);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        setWalletBalance(user?.wallet?.balance || 0);
    }, []);

    const estimatedTotal = orderType === 'market'
        ? parseFloat((stock?.currentPrice * quantity).toFixed(2))
        : parseFloat((parseFloat(price || 0) * quantity).toFixed(2));

    const brokerage = parseFloat((estimatedTotal * 0.0003).toFixed(2));
    const totalWithBrokerage = side === 'buy' ? estimatedTotal + brokerage : estimatedTotal - brokerage;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const token = localStorage.getItem('token');
        if (!token) { setError('Please login first'); return; }

        if (!quantity || quantity < 1) { setError('Enter valid quantity'); return; }
        if ((orderType === 'limit' || orderType === 'sl') && !price) { setError('Enter limit price'); return; }
        if ((orderType === 'sl' || orderType === 'sl-m') && !triggerPrice) { setError('Enter trigger price'); return; }

        setLoading(true);
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/orders/place`, {
                stockSymbol: stock.symbol,
                transactionType: side,
                orderType,
                productType,
                quantity: parseInt(quantity),
                price: orderType !== 'market' ? parseFloat(price) : undefined,
                triggerPrice: (orderType === 'sl' || orderType === 'sl-m') ? parseFloat(triggerPrice) : undefined,
            }, { headers: { Authorization: `Bearer ${token}` } });

            // Update wallet in localStorage
            if (res.data.walletBalance !== undefined) {
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                user.wallet = { ...user.wallet, balance: res.data.walletBalance };
                localStorage.setItem('user', JSON.stringify(user));
                setWalletBalance(res.data.walletBalance);
            }

            setSuccess(true);
            setTimeout(() => { onSuccess?.(); }, 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Order failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-0 md:p-6">
            <motion.div
                initial={{ opacity: 0, y: 80 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 80 }}
                className="bg-[#111827] w-full md:max-w-lg rounded-t-3xl md:rounded-3xl border border-white/10 overflow-hidden"
            >
                {/* Header */}
                <div className={`px-6 pt-5 pb-4 ${side === 'buy' ? 'bg-emerald-500/10 border-b border-emerald-500/20' : 'bg-red-500/10 border-b border-red-500/20'}`}>
                    <div className="flex items-center justify-between mb-3">
                        <div>
                            <h2 className="text-xl font-black text-white">{stock?.symbol}</h2>
                            <p className="text-sm text-gray-400 truncate max-w-xs">{stock?.name}</p>
                        </div>
                        <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors">
                            <X size={18} />
                        </button>
                    </div>

                    {/* Buy/Sell toggle */}
                    <div className="flex gap-1 bg-black/20 p-1 rounded-xl">
                        <button
                            type="button"
                            onClick={() => setSide('buy')}
                            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${side === 'buy' ? 'bg-emerald-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                        >
                            BUY
                        </button>
                        <button
                            type="button"
                            onClick={() => setSide('sell')}
                            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${side === 'sell' ? 'bg-red-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                        >
                            SELL
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                    {/* LTP */}
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-400">LTP</span>
                        <span className="font-bold text-white">₹{stock?.currentPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>

                    {/* Product Type */}
                    <div>
                        <label className="text-xs text-gray-400 uppercase tracking-wider mb-1.5 block">Product</label>
                        <div className="flex gap-2">
                            {PRODUCT_TYPES.map(p => (
                                <button
                                    key={p.value}
                                    type="button"
                                    title={p.desc}
                                    onClick={() => setProductType(p.value)}
                                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${productType === p.value ? (side === 'buy' ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400' : 'border-red-500 bg-red-500/20 text-red-400') : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/8'}`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Order Type */}
                    <div>
                        <label className="text-xs text-gray-400 uppercase tracking-wider mb-1.5 block">Order Type</label>
                        <div className="flex gap-2 flex-wrap">
                            {ORDER_TYPES.map(t => (
                                <button
                                    key={t.value}
                                    type="button"
                                    title={t.desc}
                                    onClick={() => setOrderType(t.value)}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border ${orderType === t.value ? (side === 'buy' ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400' : 'border-red-500 bg-red-500/20 text-red-400') : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/8'}`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Quantity */}
                    <div>
                        <label className="text-xs text-gray-400 uppercase tracking-wider mb-1.5 block">
                            Quantity {stock?.lotSize ? `(Lot Size: ${stock.lotSize})` : ''}
                        </label>
                        <input
                            type="number"
                            min={stock?.lotSize || 1}
                            step={stock?.lotSize || 1}
                            value={quantity}
                            onChange={e => setQuantity(e.target.value)}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
                            placeholder="Qty"
                        />
                    </div>

                    {/* Price (for limit/sl) */}
                    {(orderType === 'limit' || orderType === 'sl') && (
                        <div>
                            <label className="text-xs text-gray-400 uppercase tracking-wider mb-1.5 block">Limit Price</label>
                            <input
                                type="number"
                                step="0.05"
                                value={price}
                                onChange={e => setPrice(e.target.value)}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
                                placeholder={`₹ ${stock?.currentPrice?.toFixed(2)}`}
                            />
                        </div>
                    )}

                    {/* Trigger Price (for sl/sl-m) */}
                    {(orderType === 'sl' || orderType === 'sl-m') && (
                        <div>
                            <label className="text-xs text-gray-400 uppercase tracking-wider mb-1.5 block">Trigger Price</label>
                            <input
                                type="number"
                                step="0.05"
                                value={triggerPrice}
                                onChange={e => setTriggerPrice(e.target.value)}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
                                placeholder="₹ Trigger price"
                            />
                        </div>
                    )}

                    {/* Summary */}
                    <div className="bg-white/5 rounded-xl p-4 space-y-2 text-sm">
                        <div className="flex justify-between text-gray-400">
                            <span>Estimated Value</span>
                            <span className="text-white font-semibold">₹{estimatedTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between text-gray-400">
                            <span>Brokerage (0.03%)</span>
                            <span className="text-white">₹{brokerage.toFixed(2)}</span>
                        </div>
                        <div className="border-t border-white/10 pt-2 flex justify-between font-bold">
                            <span>{side === 'buy' ? 'Total Required' : 'You Receive'}</span>
                            <span className={side === 'buy' ? 'text-emerald-400' : 'text-red-400'}>₹{totalWithBrokerage.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                            <span className="flex items-center gap-1"><Wallet size={11} /> Wallet Balance</span>
                            <span>₹{walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                        </div>
                    </div>

                    {error && <p className="text-red-400 text-sm bg-red-500/10 rounded-lg px-3 py-2">{error}</p>}

                    {success ? (
                        <div className="text-center py-4 text-emerald-400 font-bold text-lg flex items-center justify-center gap-2">
                            <ShoppingCart size={22} /> Order {orderType === 'market' ? 'Executed' : 'Placed'} Successfully!
                        </div>
                    ) : (
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-4 rounded-xl font-bold text-white text-base transition-all ${loading ? 'opacity-60 cursor-not-allowed' : ''} ${side === 'buy' ? 'bg-emerald-500 hover:bg-emerald-400 shadow-lg shadow-emerald-500/30' : 'bg-red-500 hover:bg-red-400 shadow-lg shadow-red-500/30'}`}
                        >
                            {loading ? 'Placing Order...' : `${side === 'buy' ? 'BUY' : 'SELL'} ${stock?.symbol}`}
                        </button>
                    )}
                </form>
            </motion.div>
        </div>
    );
};

export default OrderModal;
