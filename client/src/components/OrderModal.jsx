import React, { useState, useEffect } from 'react';
import api from '../api';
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
            const res = await api.post('/api/orders/place', {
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
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-0 md:p-6">
            <motion.div
                initial={{ opacity: 0, y: 80 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 80 }}
                className="bg-white w-full md:max-w-lg rounded-t-3xl md:rounded-3xl border border-gray-200 overflow-hidden shadow-2xl"
            >
                {/* Header */}
                <div className={`px-6 pt-5 pb-4 ${side === 'buy' ? 'bg-primary/5 border-b border-primary/10' : 'bg-red-50 border-b border-red-100'}`}>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-xl font-black text-gray-900">{stock?.symbol}</h2>
                            <p className="text-sm text-gray-500 truncate max-w-xs">{stock?.name}</p>
                        </div>
                        <button onClick={onClose} className="p-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-full transition-colors">
                            <X size={18} className="text-gray-500" />
                        </button>
                    </div>

                    {/* Buy/Sell toggle */}
                    <div className="flex gap-1 bg-white border border-gray-200 p-1 rounded-xl shadow-sm">
                        <button
                            type="button"
                            onClick={() => setSide('buy')}
                            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${side === 'buy' ? 'bg-primary text-white shadow-md' : 'text-gray-500 hover:text-gray-900 bg-transparent'}`}
                        >
                            BUY
                        </button>
                        <button
                            type="button"
                            onClick={() => setSide('sell')}
                            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${side === 'sell' ? 'bg-red-500 text-white shadow-md' : 'text-gray-500 hover:text-gray-900 bg-transparent'}`}
                        >
                            SELL
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                    {/* LTP */}
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500 font-semibold">LTP</span>
                        <span className="font-bold text-gray-900">₹{stock?.currentPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>

                    {/* Product Type */}
                    <div>
                        <label className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1.5 block">Product</label>
                        <div className="flex gap-2">
                            {PRODUCT_TYPES.map(p => (
                                <button
                                    key={p.value}
                                    type="button"
                                    title={p.desc}
                                    onClick={() => setProductType(p.value)}
                                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${productType === p.value ? (side === 'buy' ? 'border-primary bg-primary/10 text-primary' : 'border-red-500 bg-red-50 text-red-500') : 'border-gray-200 bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Order Type */}
                    <div>
                        <label className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1.5 block">Order Type</label>
                        <div className="flex gap-2 flex-wrap">
                            {ORDER_TYPES.map(t => (
                                <button
                                    key={t.value}
                                    type="button"
                                    title={t.desc}
                                    onClick={() => setOrderType(t.value)}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border ${orderType === t.value ? (side === 'buy' ? 'border-primary bg-primary/10 text-primary' : 'border-red-500 bg-red-50 text-red-500') : 'border-gray-200 bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Quantity */}
                    <div>
                        <label className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1.5 block">
                            Quantity {stock?.lotSize ? `(Lot Size: ${stock.lotSize})` : ''}
                        </label>
                        <input
                            type="number"
                            min={stock?.lotSize || 1}
                            step={stock?.lotSize || 1}
                            value={quantity}
                            onChange={e => setQuantity(e.target.value)}
                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 font-bold placeholder-gray-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                            placeholder="Qty"
                        />
                    </div>

                    {/* Price (for limit/sl) */}
                    {(orderType === 'limit' || orderType === 'sl') && (
                        <div>
                            <label className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1.5 block">Limit Price</label>
                            <input
                                type="number"
                                step="0.05"
                                value={price}
                                onChange={e => setPrice(e.target.value)}
                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 font-bold placeholder-gray-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                                placeholder={`₹ ${stock?.currentPrice?.toFixed(2)}`}
                            />
                        </div>
                    )}

                    {/* Trigger Price (for sl/sl-m) */}
                    {(orderType === 'sl' || orderType === 'sl-m') && (
                        <div>
                            <label className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1.5 block">Trigger Price</label>
                            <input
                                type="number"
                                step="0.05"
                                value={triggerPrice}
                                onChange={e => setTriggerPrice(e.target.value)}
                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 font-bold placeholder-gray-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                                placeholder="₹ Trigger price"
                            />
                        </div>
                    )}

                    {/* Summary */}
                    <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-2 text-sm">
                        <div className="flex justify-between text-gray-500">
                            <span className="font-semibold">Estimated Value</span>
                            <span className="text-gray-900 font-bold">₹{estimatedTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                            <span className="font-semibold">Brokerage (0.03%)</span>
                            <span className="text-gray-900 font-bold">₹{brokerage.toFixed(2)}</span>
                        </div>
                        <div className="border-t border-gray-200 pt-2 flex justify-between font-bold">
                            <span className="text-gray-700">{side === 'buy' ? 'Total Required' : 'You Receive'}</span>
                            <span className={side === 'buy' ? 'text-primary' : 'text-red-500'}>₹{totalWithBrokerage.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500 font-semibold pt-1">
                            <span className="flex items-center gap-1"><Wallet size={12} className="text-gray-400" /> Wallet Balance</span>
                            <span>₹{walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-sm bg-red-50 border border-red-100 font-semibold rounded-lg px-3 py-2">{error}</p>}

                    {success ? (
                        <div className="text-center py-4 text-primary font-bold text-lg flex items-center justify-center gap-2">
                            <ShoppingCart size={22} /> Order {orderType === 'market' ? 'Executed' : 'Placed'} Successfully!
                        </div>
                    ) : (
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-4 rounded-xl font-bold text-white text-base transition-all ${loading ? 'opacity-60 cursor-not-allowed' : ''} ${side === 'buy' ? 'bg-primary hover:bg-[#00b386] shadow-md shadow-primary/20' : 'bg-red-500 hover:bg-red-600 shadow-md shadow-red-500/20'}`}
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
