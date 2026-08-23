import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, Activity, ShieldAlert, Award, ChevronRight, TrendingUp, TrendingDown, DollarSign, PieChart as PieIcon, RefreshCw, Layers, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import api from '../api';

const COLORS = ['#00e5a3', '#3b82f6', '#a855f7', '#f59e0b'];

export default function AiAdvisor() {
    const [stocks, setStocks] = useState([]);
    const [holdings, setHoldings] = useState([]);
    const [walletBalance, setWalletBalance] = useState(0);
    const [userName, setUserName] = useState('');
    const [loadingData, setLoadingData] = useState(true);
    
    // Chat state
    const [messages, setMessages] = useState([
        {
            sender: 'ai',
            text: `🎯 **Welcome to the Stogrow Quant Terminal.**

I am your quantitative assistant. I have loaded live market quotes and your portfolio holdings. 

*Ask me to scan for breakout stocks, analyze asset concentration risk, or place orders like "Buy 5 shares of TCS".*`
        }
    ]);
    const [input, setInput] = useState('');
    const [loadingChat, setLoadingChat] = useState(false);
    const [executingTrade, setExecutingTrade] = useState(null);
    const messagesEndRef = useRef(null);

    const fetchData = useCallback(async () => {
        setLoadingData(true);
        try {
            // Get live stocks
            const stocksRes = await api.get('/api/stocks');
            setStocks(stocksRes.data);

            // Get user info if logged in
            const token = localStorage.getItem('token');
            if (token) {
                const userString = localStorage.getItem('user');
                if (userString) {
                    const parsed = JSON.parse(userString);
                    setUserName(parsed.name || 'Trader');
                    setWalletBalance(parsed.wallet?.balance || 0);
                }

                // Get portfolio holdings
                const holdingsRes = await api.get('/api/orders/holdings');
                setHoldings(holdingsRes.data);
            }
        } catch (error) {
            console.error('AI Advisor: error fetching initial metrics:', error);
        } finally {
            setLoadingData(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loadingChat]);

    // Market Sentiment Calculation
    const sentiment = useMemo(() => {
        if (!stocks || stocks.length === 0) return { score: 50, label: 'Neutral', desc: 'No active stock data loaded' };
        
        // Filter out indices, focus on stocks/ETFs
        const tradable = stocks.filter(s => s.type === 'stock' || s.type === 'etf');
        const advances = tradable.filter(s => s.changePercent > 0).length;
        const total = tradable.length || 1;
        const score = Math.round((advances / total) * 100);

        let label = 'Neutral';
        let desc = 'Market displays balanced buyer and seller activity.';
        
        if (score >= 80) {
            label = 'Extreme Bullish (Greed)';
            desc = 'Heavy buying pressure. Trend momentum is extremely strong.';
        } else if (score >= 60) {
            label = 'Bullish (Greed)';
            desc = 'Positive buyer momentum dominates across sectors.';
        } else if (score <= 20) {
            label = 'Extreme Bearish (Fear)';
            desc = 'Panicked liquidations. High breakout risk for safe-haven bonds.';
        } else if (score <= 40) {
            label = 'Bearish (Fear)';
            desc = 'Negative seller flows leading price actions downwards.';
        }

        return { score, label, desc, advances, declines: total - advances };
    }, [stocks]);

    // AI Stock Scanners
    const scanners = useMemo(() => {
        if (!stocks || stocks.length === 0) return { momentum: [], value: [], income: [] };

        const tradable = stocks.filter(s => s.type === 'stock');
        
        // Momentum: top percentage gainers
        const momentum = [...tradable]
            .sort((a, b) => b.changePercent - a.changePercent)
            .slice(0, 3)
            .map(s => ({ ...s, score: 'Strong Buy', reason: 'High relative volume breakout' }));

        // Value: low PE ratio (excluding 0 or negative)
        const value = [...tradable]
            .filter(s => s.peRatio > 0 && s.peRatio < 35)
            .sort((a, b) => a.peRatio - b.peRatio)
            .slice(0, 3)
            .map(s => ({ ...s, score: 'Buy', reason: `Undervalued PE: ${s.peRatio?.toFixed(1)}` }));

        // Yield / Bonds / G-Secs
        const income = stocks.filter(s => s.type === 'bond' || s.type === 'etf').slice(0, 3);

        return { momentum, value, income };
    }, [stocks]);

    // Portfolio Audit Allocation
    const auditData = useMemo(() => {
        let investedVal = 0;
        let equityVal = 0;
        let debtVal = 0;

        holdings.forEach(h => {
            investedVal += h.currentValue;
            if (h.stock?.type === 'bond') {
                debtVal += h.currentValue;
            } else {
                equityVal += h.currentValue;
            }
        });

        const cashVal = walletBalance;
        const totalPortfolio = investedVal + cashVal;

        const data = [
            { name: 'Equity', value: totalPortfolio > 0 ? parseFloat((equityVal / totalPortfolio * 100).toFixed(1)) : 0, amount: equityVal },
            { name: 'Debt & Bonds', value: totalPortfolio > 0 ? parseFloat((debtVal / totalPortfolio * 100).toFixed(1)) : 0, amount: debtVal },
            { name: 'Cash Balance', value: totalPortfolio > 0 ? parseFloat((cashVal / totalPortfolio * 100).toFixed(1)) : 100, amount: cashVal }
        ].filter(d => d.amount > 0 || d.name === 'Cash Balance');

        // Health Score evaluation
        let score = 90;
        let warning = '';
        let recommendation = 'Your portfolio shows excellent asset class allocation and liquidity.';

        if (totalPortfolio > 0) {
            const eqPercent = (equityVal / totalPortfolio) * 100;
            const cashPercent = (cashVal / totalPortfolio) * 100;

            if (eqPercent > 85) {
                score = 65;
                warning = 'High Concentration Risk';
                recommendation = 'Equities make up >85% of your net worth. Allocate at least 15% to high-yield G-Sec Bonds to protect your principal.';
            } else if (cashPercent > 70) {
                score = 75;
                warning = 'Idle Cash Drag';
                recommendation = 'You hold over 70% in cash. Allocate to Blue-Chip stocks or Index ETFs to outpace inflation.';
            }
        } else {
            score = 100;
            recommendation = 'Fund your wallet and make your first trade to activate the Portfolio risk auditor.';
        }

        return { data, score, warning, recommendation, totalPortfolio };
    }, [holdings, walletBalance]);

    // Chat execution
    const handleSendMessage = async (textToSend) => {
        const text = textToSend || input;
        if (!text.trim()) return;

        if (!textToSend) setInput('');

        setMessages(prev => [...prev, { sender: 'user', text }]);
        setLoadingChat(true);

        try {
            const history = messages.map(m => ({ sender: m.sender, text: m.text }));
            const res = await api.post('/api/ai/chat', {
                message: text,
                chatHistory: history
            });

            setMessages(prev => [...prev, {
                sender: 'ai',
                text: res.data.text,
                action: res.data.action
            }]);
        } catch (error) {
            console.error('Advisor Chat Error:', error);
            setMessages(prev => [...prev, {
                sender: 'ai',
                text: '⚠️ I encountered an error communicating with the quant servers. Please try again shortly.'
            }]);
        } finally {
            setLoadingChat(false);
        }
    };

    const handleExecuteTrade = async (action, messageIndex) => {
        const { stockSymbol, transactionType, quantity } = action;
        setExecutingTrade(messageIndex);

        try {
            const res = await api.post('/api/orders/place', {
                stockSymbol: stockSymbol.toUpperCase(),
                transactionType,
                orderType: 'market',
                productType: 'CNC',
                quantity
            });

            if (res.data && res.data.order) {
                // Update local storage balance
                if (res.data.walletBalance !== undefined) {
                    const user = JSON.parse(localStorage.getItem('user') || '{}');
                    if (user.wallet) {
                        user.wallet.balance = res.data.walletBalance;
                        localStorage.setItem('user', JSON.stringify(user));
                    }
                }
                
                // Refresh local statistics
                fetchData();

                setMessages(prev => {
                    const next = [...prev];
                    if (next[messageIndex]) delete next[messageIndex].action;
                    next.push({
                        sender: 'ai',
                        text: `✅ **Order Executed Successfully**
Your market order to **${transactionType.toUpperCase()} ${quantity} shares of ${stockSymbol.toUpperCase()}** was filled at **₹${res.data.order.executedPrice}**.
New balance: **₹${res.data.walletBalance?.toLocaleString('en-IN')}**.`
                    });
                    return next;
                });
            }
        } catch (err) {
            console.error(err);
            const errMsg = err.response?.data?.message || 'Order execution failed.';
            setMessages(prev => [
                ...prev,
                { sender: 'ai', text: `❌ **Failed to place order**: ${errMsg}` }
            ]);
        } finally {
            setExecutingTrade(null);
        }
    };

    return (
        <div className="min-h-screen pt-4 pb-12">
            {/* Header Dashboard Title */}
            <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
                <div>
                    <div className="flex items-center gap-2.5">
                        <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-2">
                            Stogrow <span className="gradient-text-ai glow-text-ai">Advisor Copilot</span>
                        </h1>
                        <span className="text-[10px] bg-purple-500/10 border border-purple-500/30 text-purple-400 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Beta
                        </span>
                    </div>
                    <p className="text-slate-400 text-sm mt-1">Quantitative portfolio health audits and AI stock scanning engines.</p>
                </div>
                <button
                    onClick={fetchData}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                >
                    <RefreshCw size={13} className={loadingData ? 'animate-spin' : ''} />
                    Refresh Cockpit
                </button>
            </div>

            {/* Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                
                {/* LEFT COLUMN: Market Sentiment & Scanners (Width 4/12) */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                    
                    {/* Sentiment Speed Dial */}
                    <div className="glass-card flex flex-col items-center text-center">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider self-start flex items-center gap-2 mb-4">
                            <Activity size={15} className="text-primary" />
                            Market Sentiment Dial
                        </h3>
                        
                        {/* Custom visual dial */}
                        <div className="relative w-48 h-24 overflow-hidden flex items-end justify-center mb-4">
                            {/* Semi circular track */}
                            <div className="absolute w-48 h-48 rounded-full border-[10px] border-slate-800" />
                            {/* Colorful sectors overlay */}
                            <div className="absolute w-48 h-48 rounded-full border-[10px] border-t-transparent border-l-transparent border-r-transparent border-b-transparent" />
                            
                            {/* Dial needle pointing from center */}
                            <motion.div 
                                className="absolute bottom-0 w-2.5 h-20 origin-bottom bg-primary rounded-full shadow-lg shadow-primary/20"
                                initial={{ rotate: -90 }}
                                animate={{ rotate: -90 + (sentiment.score / 100) * 180 }}
                                transition={{ type: 'spring', stiffness: 60, damping: 15 }}
                                style={{ bottom: 0 }}
                            />
                            {/* Center Pin */}
                            <div className="absolute bottom-0 w-6 h-3 bg-slate-950 rounded-t-full border border-slate-700" />
                        </div>

                        <div className="mt-2">
                            <span className="text-2xl font-black text-white">{sentiment.score}%</span>
                            <h4 className="text-sm font-bold text-primary mt-0.5">{sentiment.label}</h4>
                            <p className="text-xs text-slate-400 mt-2 leading-relaxed px-4">{sentiment.desc}</p>
                        </div>
                    </div>

                    {/* AI stock scanners */}
                    <div className="glass-card flex-1">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-4">
                            <Layers size={15} className="text-purple-400" />
                            AI Stock Scanners
                        </h3>

                        <div className="flex flex-col gap-4">
                            {/* Momentum */}
                            <div>
                                <div className="flex items-center gap-1 mb-2">
                                    <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                                    <span className="text-xs font-bold text-slate-300">Breakout Momentum (NSE)</span>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    {scanners.momentum.map(s => (
                                        <div key={s.symbol} className="bg-slate-950/40 border border-slate-900 rounded-lg p-2.5 flex justify-between items-center">
                                            <div>
                                                <p className="text-xs font-bold text-white font-mono">{s.symbol}</p>
                                                <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{s.name}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-bold text-primary">+{s.changePercent?.toFixed(2)}%</p>
                                                <p className="text-[9px] text-[#00e5a3]/70 font-semibold uppercase">{s.score}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Value */}
                            <div>
                                <div className="flex items-center gap-1 mb-2">
                                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                                    <span className="text-xs font-bold text-slate-300">Undervalued Value Play</span>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    {scanners.value.map(s => (
                                        <div key={s.symbol} className="bg-slate-950/40 border border-slate-900 rounded-lg p-2.5 flex justify-between items-center">
                                            <div>
                                                <p className="text-xs font-bold text-white font-mono">{s.symbol}</p>
                                                <p className="text-[10px] text-slate-400">{s.reason}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-bold text-blue-400">₹{s.currentPrice?.toLocaleString('en-IN')}</p>
                                                <p className="text-[9px] text-blue-400/70 font-semibold uppercase">{s.score}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Income */}
                            <div>
                                <div className="flex items-center gap-1 mb-2">
                                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full" />
                                    <span className="text-xs font-bold text-slate-300">Yield & Fixed-Income</span>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    {scanners.income.map(s => (
                                        <div key={s.symbol} className="bg-slate-950/40 border border-slate-900 rounded-lg p-2.5 flex justify-between items-center">
                                            <div>
                                                <p className="text-xs font-bold text-white font-mono">{s.symbol}</p>
                                                <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{s.name}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-bold text-purple-400 font-mono">₹{s.currentPrice}</p>
                                                <p className="text-[9px] text-purple-400/80 font-bold uppercase">{s.type}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CENTER COLUMN: Quant Chat Terminal (Width 5/12) */}
                <div className="lg:col-span-5 flex flex-col glass-card p-0 overflow-hidden min-h-[500px]">
                    {/* Header */}
                    <div className="px-5 py-4 border-b border-white/5 bg-slate-950/40 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <Sparkles size={16} className="text-purple-400" />
                            <span className="text-sm font-bold text-white">Interactive Advisor Terminal</span>
                        </div>
                        <span className="text-[10px] bg-emerald-500/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full font-bold">
                            Live Node
                        </span>
                    </div>

                    {/* Chat Flow */}
                    <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 max-h-[380px] min-h-[300px]">
                        {messages.map((m, idx) => {
                            const isAi = m.sender === 'ai';
                            return (
                                <div key={idx} className={`flex flex-col ${isAi ? 'items-start' : 'items-end'} w-full`}>
                                    <div className={`text-xs px-4 py-3 rounded-2xl max-w-[85%] whitespace-pre-line leading-relaxed ${isAi ? 'bg-slate-900/60 border border-slate-800/40 text-slate-200 rounded-tl-none' : 'bg-primary text-white rounded-tr-none'}`}>
                                        {m.text}
                                    </div>
                                    
                                    {isAi && m.action && m.action.type === 'place_order' && (
                                        <div className="mt-2 w-[85%] bg-slate-950 border border-slate-800/80 rounded-xl p-4 flex flex-col gap-3 shadow-lg">
                                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Trade Execution</span>
                                                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${m.action.transactionType === 'buy' ? 'bg-[#00e5a3]/10 text-primary border border-primary/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                                                    {m.action.transactionType}
                                                </span>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-white font-mono">{m.action.stockSymbol}</h4>
                                                <p className="text-xs text-slate-400 mt-1">Quantity to execute: <span className="font-bold text-white font-mono">{m.action.quantity}</span></p>
                                            </div>
                                            <div className="flex gap-2 mt-1">
                                                <button
                                                    onClick={() => handleExecuteTrade(m.action, idx)}
                                                    disabled={executingTrade !== null}
                                                    className={`flex-1 text-xs py-2.5 rounded-lg font-bold transition-all text-center flex justify-center items-center gap-1.5 ${executingTrade === idx ? 'bg-slate-800 text-slate-400' : 'bg-primary hover:bg-[#00b88c] text-white shadow-sm cursor-pointer'}`}
                                                >
                                                    {executingTrade === idx ? (
                                                        <>
                                                            <span className="w-3.5 h-3.5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                                                            Processing...
                                                        </>
                                                    ) : (
                                                        <>Execute Trade</>
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setMessages(prev => {
                                                            const next = [...prev];
                                                            if (next[idx]) delete next[idx].action;
                                                            next.push({ sender: 'ai', text: '🚫 Trade execution rejected.' });
                                                            return next;
                                                        });
                                                    }}
                                                    disabled={executingTrade !== null}
                                                    className="px-3 text-xs py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-lg font-semibold cursor-pointer"
                                                >
                                                    Decline
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        {loadingChat && (
                            <div className="flex items-start self-start max-w-[80%]">
                                <div className="bg-slate-900/60 border border-slate-800/40 rounded-2xl rounded-tl-none px-4 py-3 flex gap-1.5 items-center">
                                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Footer Form */}
                    <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="p-4 bg-slate-950/60 border-t border-white/5 flex gap-2">
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            placeholder="Type quant query..."
                            className="flex-1 bg-slate-900 border border-slate-800 text-white rounded-xl px-4 py-3 text-xs outline-none focus:border-primary/50 transition-colors"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || loadingChat}
                            className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-all ${!input.trim() || loadingChat ? 'bg-slate-900 border-slate-800 text-slate-600' : 'bg-primary border-primary text-white cursor-pointer hover:bg-[#00b88c]'}`}
                        >
                            <Send size={15} />
                        </button>
                    </form>
                </div>

                {/* RIGHT COLUMN: AI Portfolio Health Audit (Width 3/12) */}
                <div className="lg:col-span-3 flex flex-col gap-6">
                    
                    {/* Health Score */}
                    <div className="glass-card text-center flex flex-col items-center">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider self-start flex items-center gap-2 mb-5">
                            <Award size={16} className="text-primary" />
                            AI Health Score
                        </h3>
                        
                        {/* Glowing radial score */}
                        <div className="relative w-32 h-32 flex items-center justify-center mb-3">
                            {/* Inner glow circle */}
                            <div className="absolute w-28 h-28 rounded-full border-4 border-slate-800 flex flex-col items-center justify-center">
                                <span className="text-3xl font-black text-white">{auditData.score}</span>
                                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Health</span>
                            </div>
                            {/* Glowing border ring */}
                            <svg className="w-32 h-32 transform -rotate-90">
                                <circle 
                                    cx="64" cy="64" r="58" 
                                    stroke="url(#purpleGlow)" strokeWidth="6" fill="transparent" 
                                    strokeDasharray={364}
                                    strokeDashoffset={364 - (364 * auditData.score) / 100}
                                    strokeLinecap="round"
                                />
                                <defs>
                                    <linearGradient id="purpleGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#00e5a3" />
                                        <stop offset="100%" stopColor="#a855f7" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>

                        {auditData.warning && (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold rounded-full uppercase tracking-wider mb-2">
                                <ShieldAlert size={11} />
                                {auditData.warning}
                            </div>
                        )}
                        <p className="text-xs text-slate-400 px-2 leading-relaxed">{auditData.recommendation}</p>
                    </div>

                    {/* Allocation Chart */}
                    <div className="glass-card flex-1">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-4">
                            <PieIcon size={15} className="text-blue-400" />
                            Asset Allocation
                        </h3>

                        {auditData.totalPortfolio > 0 ? (
                            <>
                                <div className="h-44">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={auditData.data}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={45}
                                                outerRadius={65}
                                                paddingAngle={4}
                                                dataKey="value"
                                            >
                                                {auditData.data.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip 
                                                contentStyle={{ background: '#0d111c', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                                labelStyle={{ color: '#fff', fontSize: '11px' }}
                                                itemStyle={{ color: '#a855f7', fontSize: '11px' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="flex flex-col gap-2 mt-2">
                                    {auditData.data.map((d, index) => (
                                        <div key={d.name} className="flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-2">
                                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                                <span className="text-slate-300">{d.name}</span>
                                            </div>
                                            <span className="font-bold text-white font-mono">{d.value}%</span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-12 text-slate-500 text-xs">
                                No portfolio investments found to generate allocation layout.
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
