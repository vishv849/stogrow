import React, { useState, useEffect, useCallback, useMemo } from 'react';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    BookOpen, CheckCircle2, Clock, XCircle, AlertCircle,
    TrendingUp, TrendingDown, X, Filter, RefreshCw, ArrowUpRight
} from 'lucide-react';

const STATUS_CONFIG = {
    executed: { label: 'Executed', icon: CheckCircle2, color: 'text-primary', bg: 'bg-primary/10 border-primary/20' },
    pending: { label: 'Pending', icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200' },
    cancelled: { label: 'Cancelled', icon: XCircle, color: 'text-gray-500', bg: 'bg-gray-100 border-gray-200' },
    rejected: { label: 'Rejected', icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50 border-red-200' },
};

const FILTERS = [
    { key: 'all', label: 'All Orders' },
    { key: 'executed', label: 'Executed' },
    { key: 'pending', label: 'Pending' },
    { key: 'cancelled', label: 'Cancelled' },
];

const fmt = (v, d = 2) => v != null ? v.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—';

const OrderRow = ({ order, onCancel, index }) => {
    const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
    const Icon = cfg.icon;
    const isBuy = order.transactionType === 'buy';
    const totalValue = (order.executionPrice || order.price || 0) * order.quantity;

    return (
        <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.04 }}
            className="glass bg-white border border-gray-200 shadow-sm rounded-xl p-4 mb-3 hover:border-primary/50 transition-all hover:shadow-md"
        >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Left: symbol + badges */}
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs ${isBuy ? 'bg-primary/10 text-primary' : 'bg-red-50 text-red-500'}`}>
                        {order.stock?.symbol?.slice(0, 2) || '??'}
                    </div>
                    <div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-black text-gray-900 font-mono text-sm">{order.stock?.symbol || '—'}</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${isBuy ? 'bg-primary/10 text-primary' : 'bg-red-50 text-red-500'}`}>
                                {order.transactionType?.toUpperCase()}
                            </span>
                            <span className="px-2 py-0.5 rounded text-xs bg-gray-50 text-gray-600 border border-gray-200 font-semibold">{order.productType}</span>
                            <span className="px-2 py-0.5 rounded text-xs bg-gray-50 text-gray-600 border border-gray-200 font-semibold">{order.orderType?.toUpperCase()}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{order.stock?.name || ''}</p>
                    </div>
                </div>

                {/* Middle: qty + price */}
                <div className="flex gap-6 text-center sm:text-left">
                    <div>
                        <p className="text-xs text-gray-500 mb-0.5">Qty</p>
                        <p className="text-sm font-bold text-gray-900">{order.quantity}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 mb-0.5">Price</p>
                        <p className="text-sm font-bold text-gray-900 font-mono">
                            {order.executionPrice ? `₹${fmt(order.executionPrice)}` : order.price ? `₹${fmt(order.price)}` : 'Market'}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 mb-0.5">Total</p>
                        <p className="text-sm font-bold text-gray-900 font-mono">₹{fmt(totalValue)}</p>
                    </div>
                </div>

                {/* Right: status + time + actions */}
                <div className="flex items-center gap-3">
                    <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${cfg.bg} ${cfg.color}`}>
                        <Icon size={12} />
                        {cfg.label}
                    </span>
                    {order.status === 'pending' && (
                        <button
                            onClick={() => onCancel(order._id)}
                            className="p-2 bg-red-50 hover:bg-red-100 rounded-lg text-red-500 transition-colors"
                            title="Cancel order"
                        >
                            <X size={14} />
                        </button>
                    )}
                    <div className="text-xs text-gray-500 text-right hidden sm:block">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                        <br />
                        {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchOrders = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) { setLoading(false); return; }
        try {
            const res = await api.get('/api/orders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOrders(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchOrders(); }, [fetchOrders]);

    const cancelOrder = async (id) => {
        const token = localStorage.getItem('token');
        try {
            await api.patch(`/api/orders/${id}/cancel`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchOrders();
        } catch (err) {
            alert(err.response?.data?.message || 'Could not cancel');
        }
    };

    const filtered = useMemo(() =>
        filter === 'all' ? orders : orders.filter(o => o.status === filter),
        [orders, filter]
    );

    // Stats
    const stats = useMemo(() => {
        const executed = orders.filter(o => o.status === 'executed');
        const buys = executed.filter(o => o.transactionType === 'buy');
        const sells = executed.filter(o => o.transactionType === 'sell');
        const totalInvested = buys.reduce((s, o) => s + (o.executionPrice || o.price || 0) * o.quantity, 0);
        const totalReturns = sells.reduce((s, o) => s + (o.executionPrice || o.price || 0) * o.quantity, 0);
        return {
            total: orders.length,
            executed: executed.length,
            pending: orders.filter(o => o.status === 'pending').length,
            cancelled: orders.filter(o => o.status === 'cancelled').length,
            totalInvested,
            totalReturns,
        };
    }, [orders]);

    if (!localStorage.getItem('token')) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-24 text-center">
                <BookOpen size={40} className="text-gray-400 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-gray-900 mb-2">Sign in to view orders</h2>
                <p className="text-gray-500">Your order history will appear here after you sign in.</p>
            </div>
        );
    }

    return (
        <div className="max-w-screen-lg mx-auto px-4 py-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 mb-1">Order Book</h1>
                    <p className="text-gray-500 text-sm">All your trades across stocks, bonds, and F&O</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => navigate('/markets')} className="flex items-center gap-2 px-4 py-2 glass bg-white border border-gray-200 shadow-sm rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition-all font-semibold">
                        <ArrowUpRight size={14} /> Markets
                    </button>
                    <button onClick={fetchOrders} className="p-2.5 glass bg-white border border-gray-200 shadow-sm rounded-xl hover:bg-gray-50 transition-colors" title="Refresh">
                        <RefreshCw size={14} className="text-gray-600" />
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                <div className="glass rounded-2xl p-4 text-center bg-white border border-gray-100 shadow-sm">
                    <p className="text-xs text-gray-500 mb-1">Total Orders</p>
                    <p className="text-2xl font-black text-gray-900">{stats.total}</p>
                </div>
                <div className="glass rounded-2xl p-4 text-center bg-white border border-gray-100 shadow-sm">
                    <p className="text-xs text-gray-500 mb-1">Executed</p>
                    <p className="text-2xl font-black text-primary">{stats.executed}</p>
                </div>
                <div className="glass rounded-2xl p-4 text-center bg-white border border-gray-100 shadow-sm">
                    <p className="text-xs text-gray-500 mb-1">Pending</p>
                    <p className="text-2xl font-black text-yellow-500">{stats.pending}</p>
                </div>
                <div className="glass rounded-2xl p-4 text-center bg-white border border-gray-100 shadow-sm">
                    <p className="text-xs text-gray-500 mb-1">Cancelled</p>
                    <p className="text-2xl font-black text-red-500">{stats.cancelled}</p>
                </div>
            </div>

            {/* Trade Value Summary */}
            {stats.totalInvested > 0 && (
                <div className="glass rounded-2xl p-5 mb-6 flex flex-col sm:flex-row gap-6 sm:gap-12 bg-white border border-gray-100 shadow-sm">
                    <div>
                        <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider font-semibold">Total Invested (Buys)</p>
                        <p className="text-2xl font-black text-gray-900 font-mono">₹{stats.totalInvested.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider font-semibold">Total Returns (Sells)</p>
                        <p className="text-2xl font-black text-primary font-mono">₹{stats.totalReturns.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider font-semibold">Net Activity</p>
                        <p className={`text-2xl font-black font-mono ${stats.totalReturns - stats.totalInvested >= 0 ? 'text-primary' : 'text-red-500'}`}>
                            {stats.totalReturns - stats.totalInvested >= 0 ? '+' : ''}₹{(stats.totalReturns - stats.totalInvested).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </p>
                    </div>
                </div>
            )}

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
                {FILTERS.map(f => (
                    <button
                        key={f.key}
                        onClick={() => setFilter(f.key)}
                        className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap shadow-sm border ${filter === f.key ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                    >
                        {f.label}
                        <span className={`ml-2 text-xs rounded-full px-2 py-0.5 ${filter === f.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'}`}>
                            {f.key === 'all' ? orders.length : orders.filter(o => o.status === f.key).length}
                        </span>
                    </button>
                ))}
            </div>

            {/* Orders List */}
            {loading ? (
                <div className="text-center py-20">
                    <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-500 text-sm">Loading orders...</p>
                </div>
            ) : filtered.length === 0 ? (
                <div className="glass rounded-2xl p-16 text-center bg-white border border-gray-100 shadow-sm">
                    <BookOpen size={40} className="text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 font-semibold mb-2">No {filter === 'all' ? '' : filter} orders yet</p>
                    <p className="text-gray-400 text-sm mb-6">Go to Markets to place your first order</p>
                    <button onClick={() => navigate('/markets')} className="px-6 py-2.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl text-sm font-bold transition-colors">
                        Explore Markets
                    </button>
                </div>
            ) : (
                <div>
                    <AnimatePresence>
                        {filtered.map((order, i) => (
                            <OrderRow key={order._id} order={order} onCancel={cancelOrder} index={i} />
                        ))}
                    </AnimatePresence>
                    <p className="text-center text-xs text-gray-400 mt-6 font-semibold pb-10">Showing {filtered.length} of {orders.length} orders</p>
                </div>
            )}
        </div>
    );
};

export default Orders;
