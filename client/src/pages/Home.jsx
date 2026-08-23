import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api';
import {
    ArrowRight, TrendingUp, TrendingDown, Activity, Shield, Zap,
    BarChart2, Globe, DollarSign, BookOpen, ChevronRight, Star,
    Wallet, PieChart, Clock, User
} from 'lucide-react';

const MARKET_SNAPSHOTS = [
    { symbol: 'NIFTY 50', label: 'NIFTY 50' },
    { symbol: 'BANK NIFTY', label: 'BANK NIFTY' },
    { symbol: 'GOLDBEES', label: 'GOLD ETF' },
    { symbol: 'RELIANCE', label: 'RELIANCE' },
    { symbol: 'TCS', label: 'TCS' },
    { symbol: 'HDFCBANK', label: 'HDFC BANK' },
];

const FEATURES = [
    { icon: Activity, color: 'text-primary', bg: 'bg-primary/10 border-primary/20', title: 'Live Market Data', desc: 'Prices refresh every 2.5 seconds across Stocks, ETFs, Bonds, Futures & Options.' },
    { icon: BarChart2, color: 'text-blue-500', bg: 'bg-blue-500/10 border-blue-500/20', title: 'F&O Trading', desc: 'Place Futures & Options orders with CNC, MIS, and NRML product types.' },
    { icon: Shield, color: 'text-violet-500', bg: 'bg-violet-500/10 border-violet-500/20', title: 'Multi-Asset Portfolio', desc: 'Unified portfolio tracks Mutual Funds and Stocks with live P&L and returns.' },
    { icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-500/10 border-yellow-500/20', title: 'Smart Order Engine', desc: 'Market, Limit, Stop Loss, and SL-M orders with real-time brokerage calculation.' },
    { icon: Globe, color: 'text-cyan-500', bg: 'bg-cyan-500/10 border-cyan-500/20', title: 'Bonds & G-Secs', desc: 'Invest in Government Securities and corporate bonds with coupon and maturity info.' },
    { icon: Star, color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/20', title: 'Fund Analysis', desc: 'Deep-dive into 15+ multi-asset mutual funds: Sharpe ratio, AUM, top holdings.' },
];

const ASSET_CLASSES = [
    { label: 'NSE Stocks', count: '22+', icon: TrendingUp, color: 'text-primary', desc: 'Large-cap equities' },
    { label: 'Bond/G-Secs', count: '7', icon: DollarSign, color: 'text-blue-500', desc: 'Govt & corporate debt' },
    { label: 'Futures', count: '5', icon: BarChart2, color: 'text-yellow-500', desc: 'Index & commodity futures' },
    { label: 'Options', count: '6+', icon: Zap, color: 'text-violet-500', desc: 'NIFTY & BANKNIFTY CE/PE' },
];

const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
};

const MarketSnapshot = () => {
    const [snapshots, setSnapshots] = useState([]);

    const fetchSnap = useCallback(async () => {
        try {
            const res = await api.get('/api/stocks');
            const filtered = res.data
                .filter(s => MARKET_SNAPSHOTS.some(m => m.symbol === s.symbol))
                .map(s => ({ ...s, label: MARKET_SNAPSHOTS.find(m => m.symbol === s.symbol)?.label }));
            setSnapshots(filtered);
        } catch { }
    }, []);

    useEffect(() => {
        fetchSnap();
        const id = setInterval(fetchSnap, 3000);
        return () => clearInterval(id);
    }, [fetchSnap]);

    if (snapshots.length === 0) return null;

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 w-full max-w-6xl">
            {snapshots.map((s, i) => {
                const isUp = s.changePercent >= 0;
                return (
                    <motion.div
                        key={s.symbol}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 + i * 0.06 }}
                        className="glass rounded-2xl p-3.5 text-center hover:border-primary/50 transition-all group cursor-pointer"
                    >
                        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1.5 group-hover:text-primary transition-colors">{s.label}</p>
                        <p className="text-base font-black text-gray-900 font-mono leading-tight">
                            ₹{s.currentPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </p>
                        <p className={`text-xs font-bold flex items-center justify-center gap-0.5 mt-1 ${isUp ? 'text-primary' : 'text-red-500'}`}>
                            {isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                            {isUp ? '+' : ''}{s.changePercent?.toFixed(2)}%
                        </p>
                    </motion.div>
                );
            })}
        </div>
    );
};

// ─── Personalised Hero for logged-in users ──────────────────────────────────
const PersonalisedHero = ({ user }) => {
    const [liveStocks, setLiveStocks] = useState([]);

    const fetchSnap = useCallback(async () => {
        try {
            const res = await api.get('/api/stocks');
            setLiveStocks(res.data.slice(0, 4));
        } catch { }
    }, []);

    useEffect(() => {
        fetchSnap();
        const id = setInterval(fetchSnap, 3000);
        return () => clearInterval(id);
    }, [fetchSnap]);

    const stats = [
        {
            label: 'Wallet Balance',
            value: `₹${(user?.wallet?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
            icon: Wallet,
            color: 'bg-white border-gray-200',
            iconColor: 'text-primary',
        },
        {
            label: 'Total Invested',
            value: `₹${(user?.totalInvested || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
            icon: PieChart,
            color: 'bg-white border-gray-200',
            iconColor: 'text-blue-500',
        },
        {
            label: 'Portfolio Value',
            value: `₹${(user?.currentValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
            icon: BarChart2,
            color: 'bg-white border-gray-200',
            iconColor: 'text-violet-500',
        },
    ];

    return (
        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 pt-8 pb-20">
            {/* Greeting */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                        <User size={18} className="text-primary" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{getGreeting()},</p>
                        <h1 className="text-2xl font-black text-gray-900 leading-tight">
                            {user?.name} <span className="text-primary">👋</span>
                        </h1>
                    </div>
                </div>
                <div className="flex items-center gap-2 mt-3">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                    <span className="text-xs text-gray-500">Markets are live · Prices update every 2.5s</span>
                </div>
            </motion.div>

            {/* Stats */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {stats.map(({ label, value, icon: Icon, color, iconColor }) => (
                    <div key={label} className={`glass ${color} rounded-2xl p-5`}>
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100">
                                <Icon size={18} className={iconColor} />
                            </div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
                        </div>
                        <p className="text-2xl font-black text-gray-900 font-mono">{value}</p>
                    </div>
                ))}
            </motion.div>

            {/* Quick Actions */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="flex flex-wrap gap-3 mb-10">
                <Link to="/markets" className="group flex items-center gap-2 px-6 py-3 bg-primary hover:bg-[#00b386] text-white font-bold text-sm rounded-full transition-all hover:-translate-y-0.5 shadow-md shadow-primary/25">
                    <Activity size={16} />
                    Live Markets
                    <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/portfolio" className="flex items-center gap-2 px-6 py-3 bg-white hover:bg-gray-50 text-gray-700 font-semibold text-sm rounded-full border border-gray-200 transition-all shadow-sm">
                    <PieChart size={16} />
                    My Portfolio
                </Link>
                <Link to="/orders" className="flex items-center gap-2 px-6 py-3 bg-white hover:bg-gray-50 text-gray-700 font-semibold text-sm rounded-full border border-gray-200 transition-all shadow-sm">
                    <BookOpen size={16} />
                    Orders
                </Link>
                <Link to="/dashboard" className="flex items-center gap-2 px-6 py-3 bg-white hover:bg-gray-50 text-gray-700 font-semibold text-sm rounded-full border border-gray-200 transition-all shadow-sm">
                    <BarChart2 size={16} />
                    Funds
                </Link>
            </motion.div>

            {/* Live Market Snapshot */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                <div className="flex items-center gap-2 mb-4">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">Live Snapshot</p>
                </div>
                <MarketSnapshot />
            </motion.div>

            {/* Top movers (live) */}
            {liveStocks.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mt-8">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">Top Movers</p>
                        <Link to="/markets" className="text-xs text-primary hover:text-[#00b386] flex items-center gap-1 transition-colors">
                            View all <ChevronRight size={12} />
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {liveStocks.map((s) => {
                            const isUp = s.changePercent >= 0;
                            return (
                                <Link key={s.symbol} to={`/markets/${s.symbol}`} className="glass rounded-xl p-4 hover:border-primary transition-all group">
                                    <div className="flex items-start justify-between mb-2">
                                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black ${isUp ? 'bg-primary/10 text-primary' : 'bg-red-500/10 text-red-500'}`}>
                                            {s.symbol.slice(0, 2)}
                                        </div>
                                        <span className={`text-xs font-bold ${isUp ? 'text-primary' : 'text-red-500'}`}>
                                            {isUp ? '+' : ''}{s.changePercent?.toFixed(2)}%
                                        </span>
                                    </div>
                                    <p className="text-xs font-bold text-gray-900 font-mono mb-0.5">{s.symbol}</p>
                                    <p className="text-sm font-black text-gray-900 font-mono">₹{s.currentPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                                </Link>
                            );
                        })}
                    </div>
                </motion.div>
            )}
        </div>
    );
};

// ─── Generic Landing Hero for guests ────────────────────────────────────────
const LandingHero = ({ onOpenAuth }) => (
    <main className="relative z-10 flex flex-col items-center justify-center pt-16 pb-32 px-4 text-center">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="mb-16 mt-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 bg-white text-gray-700 shadow-sm text-sm font-semibold mb-8">
                <span className="relative w-2 h-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                </span>
                Live Markets • Stocks • Bonds • F&O
            </div>

            <h1 className="text-6xl md:text-8xl font-black mb-5 tracking-tight leading-[0.9]">
                <span className="text-[#44475b]">STO</span>
                <span className="text-primary">GROW</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-500 max-w-2xl mx-auto mb-10 font-light leading-relaxed">
                Your all-in-one trading terminal. Trade Stocks, ETFs, Bonds, and F&O with
                <span className="text-gray-900 font-semibold"> live market prices</span> and instant order execution.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
                <button
                    onClick={onOpenAuth}
                    className="group flex items-center gap-2 px-8 py-4 bg-primary hover:bg-[#00b386] text-white font-bold text-base rounded-full transition-all hover:-translate-y-1 shadow-lg shadow-primary/25"
                >
                    <Activity size={18} />
                    Get Started Free
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <Link to="/markets" className="flex items-center gap-2 px-8 py-4 bg-white hover:bg-gray-50 text-gray-700 font-semibold text-base rounded-full border border-gray-200 shadow-sm transition-all">
                    <BarChart2 size={18} />
                    Explore Markets
                </Link>
            </div>

            {/* Live market snapshot */}
            <div className="flex flex-col items-center gap-3">
                <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold flex items-center gap-2">
                    <span className="w-12 h-px bg-gray-200" /> Live Snapshot <span className="w-12 h-px bg-gray-200" />
                </p>
                <MarketSnapshot />
            </div>
        </motion.div>

        {/* Asset Classes */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }} className="w-full max-w-4xl mb-20">
            <h2 className="text-xs text-gray-400 uppercase tracking-widest font-semibold mb-6 flex items-center justify-center gap-2">
                <span className="w-12 h-px bg-gray-200" /> Trade Across Asset Classes <span className="w-12 h-px bg-gray-200" />
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {ASSET_CLASSES.map(({ label, count, icon: Icon, color, desc }) => (
                    <div key={label} className="glass rounded-2xl p-5 text-left hover:border-primary/50 transition-all group shadow-sm">
                        <Icon size={22} className={`${color} mb-3`} />
                        <p className="text-2xl font-black text-gray-900 mb-0.5">{count}</p>
                        <p className="text-sm font-bold text-gray-900">{label}</p>
                        <p className="text-xs text-gray-500 mt-1">{desc}</p>
                    </div>
                ))}
            </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.6 }} className="w-full max-w-6xl">
            <h2 className="text-xs text-gray-400 uppercase tracking-widest font-semibold mb-8 flex items-center justify-center gap-2">
                <span className="w-12 h-px bg-gray-200" /> Platform Capabilities <span className="w-12 h-px bg-gray-200" />
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-left">
                {FEATURES.map(({ icon: Icon, color, bg, title, desc }, i) => (
                    <motion.div
                        key={title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 + i * 0.08, duration: 0.4 }}
                        whileHover={{ y: -3 }}
                        className="glass rounded-2xl p-6 hover:border-gray-300 transition-all group cursor-default shadow-sm hover:shadow-md"
                    >
                        <div className={`inline-flex items-center justify-center w-11 h-11 rounded-xl border ${bg} mb-4`}>
                            <Icon size={20} className={color} />
                        </div>
                        <h3 className="text-base font-bold text-gray-900 mb-2 group-hover:text-primary transition-colors">{title}</h3>
                        <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                    </motion.div>
                ))}
            </div>

            {/* CTA bottom */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }} className="mt-16 glass rounded-3xl p-10 text-center border-gray-200 shadow-sm bg-white">
                <h2 className="text-3xl font-black text-gray-900 mb-3">Ready to start trading?</h2>
                <p className="text-gray-500 mb-8 max-w-md mx-auto">Sign up for free, add money to your wallet, and place your first order in under 60 seconds.</p>
                <div className="flex gap-3 justify-center">
                    <button onClick={onOpenAuth} className="flex items-center gap-2 px-8 py-3.5 bg-primary hover:bg-[#00b386] text-white font-bold rounded-full transition-all hover:-translate-y-1 shadow-lg shadow-primary/20">
                        Create Free Account <ChevronRight size={18} />
                    </button>
                    <Link to="/markets" className="flex items-center gap-2 px-8 py-3.5 bg-white hover:bg-gray-50 text-gray-700 font-semibold rounded-full border border-gray-200 shadow-sm transition-all">
                        Browse Markets
                    </Link>
                </div>
            </motion.div>
        </motion.div>
    </main>
);

// ─── Home ────────────────────────────────────────────────────────────────────
const Home = ({ currentUser, onOpenAuth }) => {
    return (
        <div className="min-h-screen relative overflow-hidden">
            {currentUser ? (
                <PersonalisedHero user={currentUser} />
            ) : (
                <LandingHero onOpenAuth={onOpenAuth} />
            )}
        </div>
    );
};

export default Home;
