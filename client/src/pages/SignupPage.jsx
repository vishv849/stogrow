import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Phone, Eye, EyeOff, ArrowRight, Shield, TrendingUp, Wallet } from 'lucide-react';
import api from '../api';

const SignupPage = ({ onLoginSuccess }) => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await api.post('/api/auth/register', formData);
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            if (onLoginSuccess) onLoginSuccess(res.data.user);
            // Navigate to portfolio so they see their new ₹10,000 balance
            navigate('/portfolio');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const features = [
        { icon: TrendingUp, title: 'Real-Time Analysis', desc: 'RSI, MACD, Bollinger Bands and more' },
        { icon: Wallet, title: 'Virtual Trading', desc: 'Practice with virtual wallet balance' },
        { icon: Shield, title: 'Secure & Private', desc: 'Your data is encrypted and safe' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0d1117] via-[#111827] to-[#0d1117] flex">
            {/* Left Panel — Branding */}
            <div className="hidden lg:flex flex-col justify-between w-1/2 p-14 relative overflow-hidden">
                <div className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-[-50px] left-[-100px] w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10">
                    <Link to="/" className="text-3xl font-black text-white tracking-tight">
                        STO<span className="text-emerald-400">GROW</span>
                    </Link>
                    <p className="text-gray-400 text-sm mt-2">India's Smart Trading Platform</p>
                </div>

                <div className="relative z-10 space-y-8">
                    <h2 className="text-5xl font-black text-white leading-tight">
                        Start Your<br />
                        <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                            Investment Journey
                        </span>
                    </h2>
                    <div className="space-y-4">
                        {features.map(({ icon: Icon, title, desc }) => (
                            <div key={title} className="flex items-start gap-4 bg-white/5 border border-white/10 rounded-2xl p-4">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                                    <Icon size={18} className="text-emerald-400" />
                                </div>
                                <div>
                                    <p className="text-white font-bold text-sm">{title}</p>
                                    <p className="text-gray-500 text-xs mt-0.5">{desc}</p>
                                </div>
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
                    <div className="lg:hidden text-center mb-8">
                        <Link to="/" className="text-3xl font-black text-white tracking-tight">
                            STO<span className="text-emerald-400">GROW</span>
                        </Link>
                    </div>

                    <div className="mb-8">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-4">
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                            <span className="text-xs text-emerald-400 font-semibold">Free Account</span>
                        </div>
                        <h1 className="text-4xl font-black text-white mb-2">Create Account</h1>
                        <p className="text-gray-400">Join thousands of investors on Stogrow</p>
                    </div>

                    {error && (
                        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                            className="mb-5 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2">Full Name</label>
                            <div className="relative">
                                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input type="text" name="name" value={formData.name} onChange={handleChange} required
                                    placeholder="Rahul Sharma"
                                    className="w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 transition-all text-sm" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2">Email Address</label>
                            <div className="relative">
                                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input type="email" name="email" value={formData.email} onChange={handleChange} required
                                    placeholder="you@example.com"
                                    className="w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 transition-all text-sm" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2">Phone Number</label>
                            <div className="relative">
                                <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                                    placeholder="+91 9876543210"
                                    className="w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 transition-all text-sm" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2">Password</label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} required minLength={6}
                                    placeholder="Min 6 characters"
                                    className="w-full pl-11 pr-12 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 transition-all text-sm" />
                                <button type="button" onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" disabled={loading}
                            className="w-full py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-emerald-500/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm mt-2">
                            {loading ? (
                                <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                                    <path fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" className="opacity-75" />
                                </svg>
                            ) : (
                                <> 🚀 Create My Account <ArrowRight size={16} /> </>
                            )}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-gray-500 text-sm">
                        Already have an account?{' '}
                        <Link to="/login" className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
                            Sign In →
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

export default SignupPage;
