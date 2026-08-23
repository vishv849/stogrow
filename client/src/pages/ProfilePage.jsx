import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    User, Mail, Phone, Wallet, Shield, TrendingUp, BarChart2,
    LogOut, ChevronRight, Calendar, Activity, IndianRupee
} from 'lucide-react';
import api from '../api';

const ProfilePage = ({ currentUser, onLogout }) => {
    const navigate = useNavigate();
    const [user, setUser] = useState(currentUser);
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(true);

    useEffect(() => {
        // Refresh user from localStorage in case it was updated
        const stored = localStorage.getItem('user');
        if (stored) setUser(JSON.parse(stored));
        else navigate('/login');
    }, [currentUser, navigate]);

    useEffect(() => {
        const fetchOrders = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;
            try {
                const res = await api.get('/api/orders/history', { headers: { Authorization: `Bearer ${token}` } });
                setOrders(res.data.slice(0, 5));
            } catch { }
            finally { setLoadingOrders(false); }
        };
        fetchOrders();
    }, []);

    if (!user) return null;

    const initials = user.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
    const joinDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'Recently';

    const statsCards = [
        { icon: Wallet, label: 'Wallet Balance', value: `₹${(user.wallet?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-100' },
        { icon: IndianRupee, label: 'Total Invested', value: `₹${(user.totalInvested || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-100' },
        { icon: TrendingUp, label: 'Current Value', value: `₹${(user.currentValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, color: 'text-violet-500', bg: 'bg-violet-50', border: 'border-violet-100' },
    ];

    const quickLinks = [
        { icon: Activity, label: 'Markets', desc: 'Browse 444+ stocks', path: '/markets' },
        { icon: BarChart2, label: 'Portfolio', desc: 'View your holdings', path: '/portfolio' },
        { icon: TrendingUp, label: 'Orders', desc: 'Track order history', path: '/orders' },
        { icon: Wallet, label: 'Funds', desc: 'Explore mutual funds', path: '/dashboard' },
    ];

    return (
        <div className="max-w-4xl mx-auto py-6 px-4">
            {/* Profile Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-[#0d1117] to-[#1a2332] rounded-3xl p-8 mb-6 relative overflow-hidden"
            >
                <div className="absolute top-[-60px] right-[-60px] w-[250px] h-[250px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="flex items-center gap-6 relative z-10">
                    {/* Avatar */}
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-500/20">
                        <span className="text-2xl font-black text-white">{initials}</span>
                    </div>

                    <div className="flex-1">
                        <h1 className="text-2xl font-black text-white mb-1">{user.name}</h1>
                        <div className="flex flex-wrap items-center gap-4 text-sm">
                            <span className="flex items-center gap-1.5 text-gray-400">
                                <Mail size={13} /> {user.email}
                            </span>
                            {user.phone && (
                                <span className="flex items-center gap-1.5 text-gray-400">
                                    <Phone size={13} /> {user.phone}
                                </span>
                            )}
                            <span className="flex items-center gap-1.5 text-gray-500">
                                <Calendar size={13} /> Joined {joinDate}
                            </span>
                        </div>
                    </div>

                    {/* KYC Badge */}
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                        user.kycStatus === 'verified'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    }`}>
                        <Shield size={12} />
                        KYC {user.kycStatus === 'verified' ? 'Verified' : 'Pending'}
                    </div>
                </div>
            </motion.div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {statsCards.map(({ icon: Icon, label, value, color, bg, border }, i) => (
                    <motion.div
                        key={label}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + i * 0.05 }}
                        className={`${bg} ${border} border rounded-2xl p-5`}
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div className={`w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-sm`}>
                                <Icon size={16} className={color} />
                            </div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">{label}</p>
                        </div>
                        <p className={`text-2xl font-black text-gray-900`}>{value}</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Quick Links */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm"
                >
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-4">Quick Actions</p>
                    <div className="space-y-2">
                        {quickLinks.map(({ icon: Icon, label, desc, path }) => (
                            <Link
                                key={label}
                                to={path}
                                className="flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-gray-50 transition-colors group"
                            >
                                <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/10 transition-colors">
                                    <Icon size={16} className="text-gray-500 group-hover:text-primary transition-colors" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-gray-900">{label}</p>
                                    <p className="text-xs text-gray-400">{desc}</p>
                                </div>
                                <ChevronRight size={14} className="text-gray-400 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                            </Link>
                        ))}
                    </div>
                </motion.div>

                {/* Recent Orders */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm"
                >
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Recent Orders</p>
                        <Link to="/orders" className="text-xs text-primary font-semibold hover:underline">View All →</Link>
                    </div>
                    {loadingOrders ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="text-center py-8">
                            <Activity size={28} className="text-gray-300 mx-auto mb-2" />
                            <p className="text-sm text-gray-400">No orders yet</p>
                            <Link to="/markets" className="text-xs text-primary font-semibold mt-2 inline-block hover:underline">
                                Start Trading →
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {orders.map((order, i) => (
                                <div key={order._id || i} className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <span className={`w-2 h-2 rounded-full ${order.transactionType === 'buy' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{order.stockSymbol}</p>
                                            <p className="text-xs text-gray-400">{order.quantity} qty × ₹{order.price?.toFixed(2)}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`text-xs font-bold uppercase ${order.transactionType === 'buy' ? 'text-emerald-600' : 'text-red-500'}`}>
                                            {order.transactionType}
                                        </p>
                                        <p className="text-xs text-gray-400">{order.status || 'executed'}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Account Details */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="bg-white border border-gray-200 rounded-2xl p-5 mt-6 shadow-sm"
            >
                <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-4">Account Details</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl border border-gray-100">
                        <User size={16} className="text-gray-400" />
                        <div>
                            <p className="text-xs text-gray-400">Full Name</p>
                            <p className="text-sm font-bold text-gray-900">{user.name}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl border border-gray-100">
                        <Mail size={16} className="text-gray-400" />
                        <div>
                            <p className="text-xs text-gray-400">Email</p>
                            <p className="text-sm font-bold text-gray-900">{user.email}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl border border-gray-100">
                        <Phone size={16} className="text-gray-400" />
                        <div>
                            <p className="text-xs text-gray-400">Phone</p>
                            <p className="text-sm font-bold text-gray-900">{user.phone || 'Not added'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl border border-gray-100">
                        <Shield size={16} className="text-gray-400" />
                        <div>
                            <p className="text-xs text-gray-400">KYC Status</p>
                            <p className={`text-sm font-bold ${user.kycStatus === 'verified' ? 'text-emerald-600' : 'text-yellow-600'}`}>
                                {user.kycStatus === 'verified' ? '✅ Verified' : '⏳ Pending'}
                            </p>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Logout Button */}
            <div className="mt-6 text-center">
                <button
                    onClick={() => { if (onLogout) onLogout(); navigate('/'); }}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-red-50 border border-red-100 text-red-500 font-bold rounded-xl hover:bg-red-100 transition-colors text-sm"
                >
                    <LogOut size={16} /> Sign Out
                </button>
            </div>
        </div>
    );
};

export default ProfilePage;
