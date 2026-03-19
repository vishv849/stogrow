import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User, Phone, TrendingUp, BarChart2, Wallet, CheckCircle, ArrowRight, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const WelcomeScreen = ({ user, onClose }) => {
    const navigate = useNavigate();

    const handleCTA = (path) => {
        onClose();
        navigate(path);
    };

    const quickActions = [
        {
            icon: TrendingUp, label: 'Explore Markets', desc: 'View live stocks, ETFs & F&O', path: '/markets',
            color: 'from-emerald-500/20 to-emerald-500/5', border: 'border-emerald-500/30', iconColor: 'text-emerald-400'
        },
        {
            icon: BarChart2, label: 'Explore Funds', desc: 'Browse 15+ multi-asset funds', path: '/dashboard',
            color: 'from-blue-500/20 to-blue-500/5', border: 'border-blue-500/30', iconColor: 'text-blue-400'
        },
        {
            icon: Wallet, label: 'Add Money', desc: 'Fund your wallet to start trading', path: '/portfolio',
            color: 'from-violet-500/20 to-violet-500/5', border: 'border-violet-500/30', iconColor: 'text-violet-400'
        },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 200 }}
            className="text-center"
        >
            {/* Success Icon */}
            <div className="relative inline-flex items-center justify-center mb-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500/30 to-cyan-500/20 border border-emerald-500/30 flex items-center justify-center">
                    <CheckCircle size={36} className="text-emerald-400" />
                </div>
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring' }}
                    className="absolute -top-1 -right-1 w-7 h-7 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center shadow-lg"
                >
                    <Sparkles size={14} className="text-white" />
                </motion.div>
            </div>

            {/* Greeting */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <h2 className="text-3xl font-black text-white mb-1">
                    Welcome, <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">{user?.name?.split(' ')[0]}!</span>
                </h2>
                <p className="text-gray-400 text-sm mb-1">{user?.email}</p>
                <p className="text-gray-500 text-xs mb-6">Your account is ready • Start investing today</p>
            </motion.div>

            {/* Wallet Balance */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="inline-flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 rounded-2xl mb-7"
            >
                <Wallet size={18} className="text-emerald-400" />
                <div className="text-left">
                    <p className="text-xs text-gray-500">Wallet Balance</p>
                    <p className="text-lg font-black text-white">₹{(user?.wallet?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="space-y-2 mb-6">
                <p className="text-xs text-gray-600 uppercase tracking-widest font-semibold mb-3">Quick Start</p>
                {quickActions.map(({ icon: Icon, label, desc, path, color, border, iconColor }, i) => (
                    <motion.button
                        key={label}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + i * 0.07 }}
                        onClick={() => handleCTA(path)}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 bg-gradient-to-r ${color} border ${border} rounded-2xl hover:scale-[1.02] transition-all group text-left`}
                    >
                        <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                            <Icon size={18} className={iconColor} />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-bold text-white">{label}</p>
                            <p className="text-xs text-gray-400">{desc}</p>
                        </div>
                        <ArrowRight size={14} className="text-gray-600 group-hover:text-gray-200 group-hover:translate-x-1 transition-all" />
                    </motion.button>
                ))}
            </motion.div>

            {/* Close button */}
            <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                onClick={onClose}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-emerald-500/30 transition-all text-sm"
            >
                Go to Home
            </motion.button>
        </motion.div>
    );
};

const AuthModal = ({ isOpen, onClose, onLoginSuccess }) => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [welcomeUser, setWelcomeUser] = useState(null); // after signup success

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const handleClose = () => {
        setWelcomeUser(null);
        setIsSignUp(false);
        setError('');
        setFormData({ name: '', email: '', password: '', phone: '' });
        onClose();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const endpoint = isSignUp ? '/api/auth/register' : '/api/auth/login';
            const payload = isSignUp
                ? formData
                : { email: formData.email, password: formData.password };

            const response = await api.post(endpoint, payload);

            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            if (onLoginSuccess) {
                onLoginSuccess(response.data.user);
            }

            if (isSignUp) {
                // Show welcome screen instead of closing
                setWelcomeUser(response.data.user);
            } else {
                handleClose();
            }
        } catch (err) {
            setError(err.response?.data?.message || 'An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setIsSignUp(!isSignUp);
        setError('');
        setWelcomeUser(null);
        setFormData({ name: '', email: '', password: '', phone: '' });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-[#0d1117]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-8 w-full max-w-md relative shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                            style={{ boxShadow: '0 0 80px rgba(16,185,129,0.08), 0 25px 50px rgba(0,0,0,0.6)' }}
                        >
                            {/* Close Button */}
                            <button
                                onClick={handleClose}
                                className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors z-10"
                            >
                                <X size={20} className="text-gray-400" />
                            </button>

                            <AnimatePresence mode="wait">
                                {welcomeUser ? (
                                    <motion.div key="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                        <WelcomeScreen user={welcomeUser} onClose={handleClose} />
                                    </motion.div>
                                ) : (
                                    <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                        {/* Header */}
                                        <div className="mb-7">
                                            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-4">
                                                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                                                <span className="text-xs text-emerald-400 font-semibold">India's Trading Platform</span>
                                            </div>
                                            <h2 className="text-3xl font-black text-white mb-1.5">
                                                {isSignUp ? 'Create Account' : 'Welcome Back'}
                                            </h2>
                                            <p className="text-gray-400 text-sm">
                                                {isSignUp ? 'Join thousands of investors on Stogrow' : 'Sign in to continue investing'}
                                            </p>
                                        </div>

                                        {/* Error Message */}
                                        <AnimatePresence>
                                            {error && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -6 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0 }}
                                                    className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl"
                                                >
                                                    <p className="text-red-400 text-sm">{error}</p>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        {/* Form */}
                                        <form onSubmit={handleSubmit} className="space-y-4">
                                            {isSignUp && (
                                                <div>
                                                    <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Full Name</label>
                                                    <div className="relative">
                                                        <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                                        <input
                                                            type="text"
                                                            name="name"
                                                            value={formData.name}
                                                            onChange={handleChange}
                                                            required={isSignUp}
                                                            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:bg-white/8 transition-all text-sm"
                                                            placeholder="Rahul Sharma"
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            <div>
                                                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Email Address</label>
                                                <div className="relative">
                                                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        value={formData.email}
                                                        onChange={handleChange}
                                                        required
                                                        className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:bg-white/8 transition-all text-sm"
                                                        placeholder="you@example.com"
                                                    />
                                                </div>
                                            </div>

                                            {isSignUp && (
                                                <div>
                                                    <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Phone Number</label>
                                                    <div className="relative">
                                                        <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                                        <input
                                                            type="tel"
                                                            name="phone"
                                                            value={formData.phone}
                                                            onChange={handleChange}
                                                            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:bg-white/8 transition-all text-sm"
                                                            placeholder="+91 9876543210"
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            <div>
                                                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Password</label>
                                                <div className="relative">
                                                    <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                                    <input
                                                        type="password"
                                                        name="password"
                                                        value={formData.password}
                                                        onChange={handleChange}
                                                        required
                                                        minLength={6}
                                                        className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:bg-white/8 transition-all text-sm"
                                                        placeholder="••••••••"
                                                    />
                                                </div>
                                            </div>

                                            {!isSignUp && (
                                                <div className="flex justify-end">
                                                    <button type="button" className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
                                                        Forgot password?
                                                    </button>
                                                </div>
                                            )}

                                            <button
                                                type="submit"
                                                disabled={loading}
                                                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-emerald-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm mt-2"
                                            >
                                                {loading ? (
                                                    <span className="flex items-center justify-center gap-2">
                                                        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                                            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                                                            <path fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" className="opacity-75" />
                                                        </svg>
                                                        Please wait...
                                                    </span>
                                                ) : (isSignUp ? '🚀 Create My Account' : 'Sign In')}
                                            </button>
                                        </form>

                                        {/* Toggle */}
                                        <div className="mt-5 text-center">
                                            <p className="text-gray-500 text-sm">
                                                {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                                                <button onClick={toggleMode} className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
                                                    {isSignUp ? 'Sign In' : 'Sign Up Free'}
                                                </button>
                                            </p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
};

export default AuthModal;
