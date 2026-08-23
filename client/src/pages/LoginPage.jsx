import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, TrendingUp, Eye, EyeOff, ArrowRight, BarChart2, Zap } from 'lucide-react';
import api from '../api';

const LoginPage = ({ onLoginSuccess }) => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await api.post('/api/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            if (onLoginSuccess) onLoginSuccess(res.data.user);
            navigate('/profile');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    const stats = [
        { icon: TrendingUp, label: 'Stocks Listed', value: '444+' },
        { icon: BarChart2, label: 'Funds Available', value: '25+' },
        { icon: Zap, label: 'Live Analysis', value: 'Real-Time' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0d1117] via-[#111827] to-[#0d1117] flex">
            {/* Left Panel — Branding */}
            <div className="hidden lg:flex flex-col justify-between w-1/2 p-14 relative overflow-hidden">
                {/* Background glow */}
                <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-[-100px] right-[-100px] w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10">
                    <Link to="/" className="text-3xl font-black text-white tracking-tight">
                        STO<span className="text-emerald-400">GROW</span>
                    </Link>
                    <p className="text-gray-400 text-sm mt-2">India's Smart Trading Platform</p>
                </div>

                <div className="relative z-10">
                    <h2 className="text-5xl font-black text-white leading-tight mb-4">
                        Trade Smarter.<br />
                        <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                            Grow Faster.
                        </span>
                    </h2>
                    <p className="text-gray-400 text-lg mb-10 leading-relaxed">
                        Access 444+ stocks, real-time analysis, and professional trading tools all in one place.
                    </p>
                    <div className="grid grid-cols-3 gap-4">
                        {stats.map(({ icon: Icon, label, value }) => (
                            <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                                <Icon size={20} className="text-emerald-400 mb-2" />
                                <p className="text-white font-black text-xl">{value}</p>
                                <p className="text-gray-500 text-xs mt-0.5">{label}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <p className="text-gray-600 text-xs relative z-10">© 2026 Stogrow. All rights reserved.</p>
            </div>

            {/* Right Panel — Form */}
            <div className="flex-1 flex items-center justify-center p-6 lg:p-14">
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="w-full max-w-md"
                >
                    {/* Mobile logo */}
                    <div className="lg:hidden text-center mb-8">
                        <Link to="/" className="text-3xl font-black text-white tracking-tight">
                            STO<span className="text-emerald-400">GROW</span>
                        </Link>
                    </div>

                    <div className="mb-8">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-4">
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                            <span className="text-xs text-emerald-400 font-semibold">Markets Open</span>
                        </div>
                        <h1 className="text-4xl font-black text-white mb-2">Welcome Back</h1>
                        <p className="text-gray-400">Sign in to your Stogrow account</p>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-5 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm"
                        >
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2">Email Address</label>
                            <div className="relative">
                                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                    placeholder="you@example.com"
                                    className="w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:bg-white/8 transition-all text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2">Password</label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    required
                                    minLength={6}
                                    placeholder="••••••••"
                                    className="w-full pl-11 pr-12 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 transition-all text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-emerald-500/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm mt-2"
                        >
                            {loading ? (
                                <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                                    <path fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" className="opacity-75" />
                                </svg>
                            ) : (
                                <> Sign In <ArrowRight size={16} /> </>
                            )}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-gray-500 text-sm">
                        Don't have an account?{' '}
                        <Link to="/signup" className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
                            Create one free →
                        </Link>
                    </p>

                    <p className="mt-4 text-center text-gray-600 text-xs">
                        <Link to="/" className="hover:text-gray-400 transition-colors">← Back to Home</Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default LoginPage;
