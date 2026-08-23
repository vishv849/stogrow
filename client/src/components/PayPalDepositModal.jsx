import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import {
    X, Wallet, CheckCircle, AlertCircle, Loader2,
    ShieldCheck, ArrowRight, IndianRupee
} from 'lucide-react';
import api from '../api';

// ─── Quick Amount Presets ──────────────────────────────────────────────────────
const PRESETS = [500, 1000, 2000, 5000, 10000];

// ─── PayPal Button Wrapper ─────────────────────────────────────────────────────
const PayPalCheckout = ({ inrAmount, onSuccess, onError, onCancel }) => {
    const usdAmount = (inrAmount / 83.0).toFixed(2);

    return (
        <div className="paypal-button-wrapper">
            <p className="text-center text-xs text-gray-400 mb-3">
                Paying <span className="font-bold text-gray-600">${usdAmount} USD</span>
                {' '}≈ <span className="font-bold text-emerald-600">₹{inrAmount.toLocaleString('en-IN')} INR</span>
            </p>
            <PayPalButtons
                style={{
                    layout: 'vertical',
                    color: 'gold',
                    shape: 'rect',
                    label: 'pay',
                    height: 48,
                }}
                createOrder={async () => {
                    const token = localStorage.getItem('token');
                    const res = await api.post(
                        '/api/payments/paypal/create-order',
                        { amount: inrAmount },
                        { headers: { Authorization: `Bearer ${token}` } }
                    );
                    return res.data.orderId;
                }}
                onApprove={async (data) => {
                    const token = localStorage.getItem('token');
                    const res = await api.post(
                        '/api/payments/paypal/capture-order',
                        { orderId: data.orderID, inrAmount },
                        { headers: { Authorization: `Bearer ${token}` } }
                    );
                    onSuccess(res.data);
                }}
                onError={(err) => {
                    console.error('PayPal error:', err);
                    onError('Payment failed. Please try again.');
                }}
                onCancel={() => onCancel()}
            />
        </div>
    );
};

// ─── Main Modal Component ──────────────────────────────────────────────────────
const PayPalDepositModal = ({ onClose, onSuccess }) => {
    const [step, setStep] = useState('amount'); // 'amount' | 'checkout' | 'success' | 'error'
    const [amount, setAmount] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [successData, setSuccessData] = useState(null);
    const [paypalConfig, setPaypalConfig] = useState(null);
    const [configLoading, setConfigLoading] = useState(true);
    const [configError, setConfigError] = useState('');

    // Fetch PayPal Client ID from backend on mount
    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const res = await api.get('/api/payments/paypal/client-id');
                if (res.data.configured) {
                    setPaypalConfig({
                        clientId: res.data.clientId,
                        currency: 'USD',
                        intent: 'capture',
                    });
                } else {
                    setConfigError('PayPal is not configured yet. Add your PayPal credentials in server/.env');
                }
            } catch {
                setConfigError('Could not connect to payment server. Make sure the server is running.');
            } finally {
                setConfigLoading(false);
            }
        };
        fetchConfig();
    }, []);

    const handleAmountSubmit = (e) => {
        e.preventDefault();
        const val = parseFloat(amount);
        if (!val || val < 100) {
            setErrorMsg('Minimum deposit is ₹100');
            return;
        }
        setErrorMsg('');
        setStep('checkout');
    };

    const handlePaymentSuccess = (data) => {
        setSuccessData(data);
        setStep('success');
        if (onSuccess) onSuccess(data);
    };

    const handlePaymentError = (msg) => {
        setErrorMsg(msg);
        setStep('error');
    };

    const handleReset = () => {
        setStep('amount');
        setAmount('');
        setErrorMsg('');
    };

    return (
        <AnimatePresence>
            <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{ backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)' }}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.93, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.93, y: 20 }}
                    transition={{ type: 'spring', damping: 22, stiffness: 260 }}
                    className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
                        <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                                <Wallet size={18} className="text-emerald-600" />
                            </div>
                            <div>
                                <h2 className="text-base font-black text-gray-900">Add Money to Wallet</h2>
                                <p className="text-xs text-gray-400">Secure payment via PayPal</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                        >
                            <X size={15} className="text-gray-500" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="p-6">
                        {/* ── Loading Config ── */}
                        {configLoading && (
                            <div className="flex flex-col items-center justify-center py-10">
                                <Loader2 size={28} className="text-[#003087] animate-spin mb-3" />
                                <p className="text-sm text-gray-500">Connecting to PayPal...</p>
                            </div>
                        )}

                        {/* ── Config Error (Not Configured) ── */}
                        {!configLoading && configError && (
                            <div className="py-4">
                                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-4">
                                    <div className="flex items-start gap-3">
                                        <AlertCircle size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-sm font-bold text-amber-800 mb-1">PayPal Setup Required</p>
                                            <p className="text-xs text-amber-700 leading-relaxed">{configError}</p>
                                        </div>
                                    </div>
                                </div>
                                <SetupGuide />
                                <button
                                    onClick={onClose}
                                    className="w-full mt-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl text-sm transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        )}

                        {/* ── Step: Amount ── */}
                        {!configLoading && !configError && step === 'amount' && (
                            <form onSubmit={handleAmountSubmit}>
                                {/* Quick Presets */}
                                <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-2">Quick Select</p>
                                <div className="flex gap-2 flex-wrap mb-4">
                                    {PRESETS.map((p) => (
                                        <button
                                            type="button"
                                            key={p}
                                            onClick={() => setAmount(String(p))}
                                            className={`flex-1 min-w-[calc(20%-8px)] py-2 rounded-xl text-sm font-bold border transition-all ${
                                                amount === String(p)
                                                    ? 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-200'
                                                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-emerald-300 hover:text-emerald-600'
                                            }`}
                                        >
                                            ₹{p >= 1000 ? `${p / 1000}K` : p}
                                        </button>
                                    ))}
                                </div>

                                {/* Custom Amount */}
                                <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-2">Or Enter Custom Amount</p>
                                <div className="relative mb-1">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-lg">₹</span>
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => { setAmount(e.target.value); setErrorMsg(''); }}
                                        min="100"
                                        placeholder="Enter amount (min ₹100)"
                                        className="w-full pl-9 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-300 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all font-semibold text-lg"
                                    />
                                </div>
                                {errorMsg && (
                                    <p className="text-xs text-red-500 mb-3 flex items-center gap-1">
                                        <AlertCircle size={12} /> {errorMsg}
                                    </p>
                                )}
                                {amount && parseFloat(amount) >= 100 && (
                                    <p className="text-xs text-gray-400 mb-4">
                                        ≈ ${(parseFloat(amount) / 83).toFixed(2)} USD will be charged by PayPal
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={!amount || parseFloat(amount) < 100}
                                    className="w-full py-3.5 bg-[#003087] hover:bg-[#001f6a] disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-900/20"
                                >
                                    <span className="text-[#ffc439] font-black italic text-lg tracking-tight">Pay</span>
                                    <span className="text-white font-black italic text-lg tracking-tight">Pal</span>
                                    <ArrowRight size={16} />
                                </button>
                            </form>
                        )}

                        {/* ── Step: PayPal Checkout ── */}
                        {!configLoading && !configError && step === 'checkout' && paypalConfig && (
                            <div>
                                <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase tracking-wider">Depositing</p>
                                        <p className="text-3xl font-black text-gray-900">₹{parseFloat(amount).toLocaleString('en-IN')}</p>
                                    </div>
                                    <button
                                        onClick={() => setStep('amount')}
                                        className="text-xs text-gray-400 hover:text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg transition-colors"
                                    >
                                        Change
                                    </button>
                                </div>

                                <div className="bg-[#fafcff] border border-[#e6eeff] rounded-2xl p-4 mb-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <ShieldCheck size={14} className="text-[#003087]" />
                                        <p className="text-xs font-semibold text-[#003087]">Secured by PayPal</p>
                                    </div>
                                    <PayPalScriptProvider options={paypalConfig}>
                                        <PayPalCheckout
                                            inrAmount={parseFloat(amount)}
                                            onSuccess={handlePaymentSuccess}
                                            onError={handlePaymentError}
                                            onCancel={() => setStep('amount')}
                                        />
                                    </PayPalScriptProvider>
                                </div>

                                <p className="text-center text-[11px] text-gray-400 leading-relaxed">
                                    By proceeding you agree to PayPal's terms. Your payment is protected by PayPal Buyer Protection.
                                </p>
                            </div>
                        )}

                        {/* ── Step: Success ── */}
                        {step === 'success' && successData && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col items-center text-center py-4"
                            >
                                <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center mb-4">
                                    <CheckCircle size={32} className="text-emerald-500" />
                                </div>
                                <h3 className="text-xl font-black text-gray-900 mb-1">Money Added! 🎉</h3>
                                <p className="text-sm text-gray-500 mb-4">Your wallet has been credited successfully</p>

                                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 w-full mb-5">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-xs text-gray-500">Amount Deposited</span>
                                        <span className="font-black text-emerald-600 text-lg">
                                            ₹{parseFloat(amount).toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-xs text-gray-500">New Wallet Balance</span>
                                        <span className="font-bold text-gray-900">
                                            ₹{successData.wallet?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                    {successData.captureId && (
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs text-gray-500">Transaction ID</span>
                                            <span className="text-xs font-mono text-gray-600 truncate max-w-[160px]">{successData.captureId}</span>
                                        </div>
                                    )}
                                </div>

                                <button
                                    onClick={onClose}
                                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors"
                                >
                                    Done
                                </button>
                            </motion.div>
                        )}

                        {/* ── Step: Error ── */}
                        {step === 'error' && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex flex-col items-center text-center py-4"
                            >
                                <div className="w-14 h-14 rounded-full bg-red-50 border-2 border-red-200 flex items-center justify-center mb-4">
                                    <AlertCircle size={26} className="text-red-500" />
                                </div>
                                <h3 className="text-lg font-black text-gray-900 mb-2">Payment Failed</h3>
                                <p className="text-sm text-gray-500 mb-5">{errorMsg || 'Something went wrong. Please try again.'}</p>
                                <button
                                    onClick={handleReset}
                                    className="w-full py-3 bg-gray-900 hover:bg-gray-700 text-white font-bold rounded-xl transition-colors"
                                >
                                    Try Again
                                </button>
                            </motion.div>
                        )}
                    </div>

                    {/* Footer Security Badge */}
                    {!configLoading && !configError && step !== 'success' && step !== 'error' && (
                        <div className="flex items-center justify-center gap-2 py-3 bg-gray-50 border-t border-gray-100">
                            <ShieldCheck size={12} className="text-gray-400" />
                            <p className="text-[11px] text-gray-400">256-bit SSL · PayPal Buyer Protection · No card stored on our servers</p>
                        </div>
                    )}
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

// ─── Setup Guide (shown when PayPal not configured) ───────────────────────────
const SetupGuide = () => (
    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 text-left">
        <p className="text-xs font-bold text-gray-700 mb-3 uppercase tracking-wide">Quick Setup (2 minutes)</p>
        <ol className="space-y-2.5">
            {[
                { step: '1', text: 'Go to developer.paypal.com → Log in or sign up free' },
                { step: '2', text: 'Click "Apps & Credentials" → "Create App"' },
                { step: '3', text: 'Copy your Client ID and Secret (Sandbox for testing)' },
                { step: '4', text: 'Open server/.env → paste PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET' },
                { step: '5', text: 'Restart the server → come back here to deposit!' },
            ].map(({ step, text }) => (
                <li key={step} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#003087] text-white text-[10px] font-black flex items-center justify-center flex-shrink-0 mt-0.5">
                        {step}
                    </span>
                    <span className="text-xs text-gray-600 leading-relaxed">{text}</span>
                </li>
            ))}
        </ol>
        <a
            href="https://developer.paypal.com/dashboard/applications"
            target="_blank"
            rel="noreferrer"
            className="mt-3 flex items-center justify-center gap-1.5 w-full py-2 bg-[#003087] hover:bg-[#001f6a] text-white font-bold text-xs rounded-xl transition-colors"
        >
            Open PayPal Developer Dashboard <ArrowRight size={12} />
        </a>
    </div>
);

export default PayPalDepositModal;
