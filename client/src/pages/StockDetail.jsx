import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, ReferenceLine
} from 'recharts';
import {
    ArrowLeft, TrendingUp, TrendingDown, ShoppingCart,
    BarChart2, Globe, Activity, Info, RefreshCw, BookOpen, Zap, AlertTriangle, Sparkles
} from 'lucide-react';
import OrderModal from '../components/OrderModal';
import { calcMA, calcRSI, calcMACD, calcBollinger, generateSignal } from '../utils/technicalIndicators';

const fmt = (v, d = 2) => v != null ? v.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—';
const fmtVol = (v) => {
    if (!v) return '—';
    if (v >= 1e7) return (v / 1e7).toFixed(2) + ' Cr';
    if (v >= 1e5) return (v / 1e5).toFixed(2) + ' L';
    return v.toLocaleString('en-IN');
};

const CHART_RANGES = [
    { label: '1D', key: '1d' },
    { label: '1W', key: '1w' },
    { label: '1M', key: '1m' },
];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="glass rounded-xl p-3 text-xs shadow-md border border-slate-800">
            <p className="text-slate-400 mb-1">{label}</p>
            <p className="text-white font-bold text-sm">₹{fmt(payload[0]?.value)}</p>
            {payload[0]?.payload?.volume && (
                <p className="text-slate-400 mt-0.5">Vol: {fmtVol(payload[0].payload.volume)}</p>
            )}
        </div>
    );
};

const StatCard = ({ label, value, sub, color }) => (
    <div className="glass rounded-xl p-4 border border-slate-800/60 shadow-sm">
        <p className="text-xs text-slate-400 uppercase tracking-wider mb-1.5">{label}</p>
        <p className={`text-base font-black ${color || 'text-white'} leading-tight`}>{value}</p>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
    </div>
);

const AnalystBar = ({ buy, hold, sell }) => {
    const total = buy + hold + sell || 1;
    return (
        <div className="glass rounded-xl p-5 border border-slate-800/80 shadow-sm">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-4">Analyst Consensus</p>
            <div className="flex gap-1 h-3 rounded-full overflow-hidden mb-3">
                <div className="bg-primary rounded-l-full transition-all" style={{ width: `${buy / total * 100}%` }} />
                <div className="bg-yellow-500 transition-all" style={{ width: `${hold / total * 100}%` }} />
                <div className="bg-red-500 rounded-r-full transition-all" style={{ width: `${sell / total * 100}%` }} />
            </div>
            <div className="flex justify-between text-xs">
                <span className="text-primary font-bold">Buy {buy}</span>
                <span className="text-yellow-500 font-bold">Hold {hold}</span>
                <span className="text-red-400 font-bold">Sell {sell}</span>
            </div>
        </div>
    );
};

const StockDetail = ({ onOpenAuth, currentUser }) => {
    const { symbol } = useParams();
    const navigate = useNavigate();
    const [stock, setStock] = useState(null);
    const [loading, setLoading] = useState(true);
    const [priceChange, setPriceChange] = useState(null); // 'up' | 'down'
    const [showModal, setShowModal] = useState(false);
    const [modalSide, setModalSide] = useState('buy');
    const [chartRange] = useState('1d');
    const [chartData, setChartData] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');
    const intervalRef = useRef(null);
    const prevPrice = useRef(null);

    // Fake analyst ratings (deterministic from symbol)
    const analystRatings = (() => {
        const hash = symbol?.split('').reduce((a, c) => a + c.charCodeAt(0), 0) || 50;
        const buy = 6 + (hash % 8);
        const hold = 3 + (hash % 5);
        const sell = 1 + (hash % 3);
        return { buy, hold, sell };
    })();

    const fetchStock = useCallback(async (silent = false) => {
        try {
            const res = await api.get(`/api/stocks/${symbol}`);
            const data = res.data;
            if (prevPrice.current !== null) {
                setPriceChange(data.currentPrice > prevPrice.current ? 'up' : data.currentPrice < prevPrice.current ? 'down' : null);
                setTimeout(() => setPriceChange(null), 800);
            }
            prevPrice.current = data.currentPrice;
            if (data.candles?.length) setChartData(data.candles);
            setStock(data);
        } catch { }
        finally { if (!silent) setLoading(false); }
    }, [symbol]);

    useEffect(() => {
        fetchStock();
        intervalRef.current = setInterval(() => fetchStock(true), 2000);
        return () => clearInterval(intervalRef.current);
    }, [fetchStock]);

    // Technical indicators computed from live candle data
    const indicators = useMemo(() => {
        const closes = chartData.map(c => c.close).filter(Boolean);
        if (closes.length < 15) return null;
        const price = closes[closes.length - 1];
        const ma20 = calcMA(closes, 20);
        const ma50 = calcMA(closes, 50);
        const rsi = calcRSI(closes, 14);
        const macdData = calcMACD(closes);
        const bollinger = calcBollinger(closes, 20);
        const signal = generateSignal(price, ma20, ma50, rsi, macdData);
        return { ma20, ma50, rsi, macdData, bollinger, signal, price };
    }, [chartData]);

    const openModal = (side) => {
        if (!localStorage.getItem('token')) {
            if (onOpenAuth) onOpenAuth();
            return;
        }
        setModalSide(side);
        setShowModal(true);
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                <p className="text-slate-400 text-sm">Loading {symbol}...</p>
            </div>
        </div>
    );

    if (!stock) return (
        <div className="min-h-screen flex items-center justify-center text-slate-400">
            <div className="text-center">
                <p className="text-xl font-bold text-white mb-2">Instrument not found</p>
                <p className="text-slate-500 mb-6">"{symbol}" could not be loaded</p>
                <button onClick={() => navigate('/markets')} className="px-6 py-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors font-semibold cursor-pointer">
                    Back to Markets
                </button>
            </div>
        </div>
    );

    const isUp = stock.changePercent >= 0;
    const isBond = stock.type === 'bond';
    const isFO = stock.type === 'futures' || stock.type === 'options';
    const chartMin = chartData.length ? Math.min(...chartData.map(c => c.low || c.close)) * 0.9995 : 0;
    const chartMax = chartData.length ? Math.max(...chartData.map(c => c.high || c.close)) * 1.0005 : 100;
    const prevClose = stock.previousClose;

    return (
        <div className="max-w-screen-xl mx-auto px-4 py-6">
            {/* Back + header */}
            <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/markets')} className="p-2 glass rounded-xl hover:bg-slate-800 transition-colors shadow-sm cursor-pointer">
                        <ArrowLeft size={18} className="text-slate-300" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-2xl font-black text-white font-mono">{stock.symbol}</h1>
                            <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs text-slate-300 uppercase font-bold">{stock.type}</span>
                            <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs text-slate-400 font-bold">{stock.exchange || 'NSE'}</span>
                            {stock.sector && <span className="px-2.5 py-1 bg-blue-500/10 border border-blue-500/30 rounded-full text-xs text-blue-400 font-bold">{stock.sector}</span>}
                        </div>
                        <p className="text-slate-400 text-sm mt-1">{stock.name}</p>
                    </div>
                </div>
                <button onClick={() => fetchStock()} className="p-2 glass rounded-xl hover:bg-slate-800 transition-colors shadow-sm cursor-pointer" title="Refresh">
                    <RefreshCw size={15} className="text-slate-400" />
                </button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* LEFT: price + chart + stats */}
                <div className="xl:col-span-2 space-y-4">
                    {/* Price Banner */}
                    <div className={`glass rounded-2xl p-6 transition-all border border-slate-800/80 ${priceChange === 'up' ? 'price-flash-up' : priceChange === 'down' ? 'price-flash-down' : ''}`}>
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                            <div>
                                <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider">Last Traded Price</p>
                                <p className="text-5xl font-black text-white font-mono leading-none">
                                    ₹{fmt(stock.currentPrice)}
                                </p>
                                <div className="flex items-center gap-3 mt-3 flex-wrap">
                                    <span className={`flex items-center gap-1.5 text-base font-bold ${isUp ? 'text-primary animate-pulse' : 'text-red-500'}`}>
                                        {isUp ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                                        {isUp ? '+' : ''}₹{fmt(stock.change)}
                                        <span className={isUp ? 'stat-up' : 'stat-down'}>
                                            {isUp ? '+' : ''}{fmt(stock.changePercent)}%
                                        </span>
                                    </span>
                                    <span className="text-xs text-slate-400">vs prev close ₹{fmt(prevClose)}</span>
                                </div>
                            </div>

                            {/* Mini OHLCV */}
                            <div className="flex gap-5 text-center">
                                {[
                                    { l: 'Open', v: stock.openPrice },
                                    { l: "Today's High", v: stock.todayHigh || stock.high52w },
                                    { l: "Today's Low", v: stock.todayLow || stock.low52w },
                                ].map(({ l, v }) => (
                                    <div key={l}>
                                        <p className="text-xs text-slate-400 mb-0.5">{l}</p>
                                        <p className="text-sm font-bold text-white font-mono">₹{fmt(v)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Chart */}
                    {chartData.length > 0 && (
                        <div className="glass rounded-2xl p-5 border border-slate-800/80">
                            <div className="flex justify-between items-center mb-4">
                                <p className="text-sm font-bold text-white flex items-center gap-2">
                                    <Activity size={14} className="text-primary animate-pulse" />
                                    Intraday Chart
                                </p>
                                <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-850">
                                    {CHART_RANGES.map(r => (
                                        <button key={r.key} className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${chartRange === r.key ? 'bg-slate-900 text-primary shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}>
                                            {r.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <ResponsiveContainer width="100%" height={240}>
                                <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={isUp ? '#00e5a3' : '#ff4b6b'} stopOpacity={0.15} />
                                            <stop offset="95%" stopColor={isUp ? '#00e5a3' : '#ff4b6b'} stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                                    <XAxis dataKey="time" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                                    <YAxis domain={[chartMin, chartMax]} tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => '₹' + v.toLocaleString('en-IN', { maximumFractionDigits: 0 })} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <ReferenceLine y={prevClose} stroke="rgba(255,255,255,0.15)" strokeDasharray="6 3" />
                                    <Area
                                        type="monotone"
                                        dataKey="close"
                                        stroke={isUp ? '#00e5a3' : '#ff4b6b'}
                                        strokeWidth={2}
                                        fill="url(#priceGrad)"
                                        dot={false}
                                        activeDot={{ r: 4, fill: isUp ? '#00e5a3' : '#ff4b6b', strokeWidth: 0 }}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                            <p className="text-center text-xs text-slate-500 mt-2 font-semibold font-mono">Dashed line = Previous Close (₹{fmt(prevClose)})</p>
                        </div>
                    )}

                    {/* Tabs: Overview / Fundamentals / Analysis / F&O Info */}
                    <div className="flex gap-1 bg-slate-950 p-1 rounded-xl mb-0 border border-slate-900 overflow-x-auto">
                        {[
                            { key: 'overview', label: 'Overview' },
                            { key: 'fundamentals', label: 'Fundamentals' },
                            { key: 'analysis', label: '⚡ Technical indicators' },
                            ...(isFO ? [{ key: 'fo', label: 'F&O Details' }] : []),
                            ...(isBond ? [{ key: 'bond', label: 'Bond Info' }] : []),
                        ].map(t => (
                            <button
                                key={t.key}
                                onClick={() => setActiveTab(t.key)}
                                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${activeTab === t.key ? 'bg-slate-905 text-primary shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                            {activeTab === 'overview' && (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    <StatCard label="Prev Close" value={`₹${fmt(stock.previousClose)}`} />
                                    <StatCard label="Open" value={`₹${fmt(stock.openPrice)}`} />
                                    <StatCard label="52W High" value={`₹${fmt(stock.high52w)}`} color="text-primary" />
                                    <StatCard label="52W Low" value={`₹${fmt(stock.low52w)}`} color="text-red-500" />
                                    <StatCard label="Volume" value={fmtVol(stock.volume)} />
                                    <StatCard label="Avg Volume" value={fmtVol(stock.avgVolume || stock.volume * 0.9)} />
                                    <StatCard label="Exchange" value={stock.exchange || 'NSE'} />
                                    <StatCard label="Type" value={stock.type?.toUpperCase()} />
                                </div>
                            )}
                            {activeTab === 'fundamentals' && (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    <StatCard label="Market Cap" value={stock.marketCap ? `₹${(stock.marketCap / 1e12).toFixed(2)}T` : '—'} />
                                    <StatCard label="P/E Ratio" value={stock.pe ? fmt(stock.pe, 1) + 'x' : (15 + Math.abs(stock.symbol?.charCodeAt(0) % 20) + 'x')} />
                                    <StatCard label="EPS" value={stock.eps ? `₹${fmt(stock.eps)}` : `₹${fmt(stock.currentPrice / 20, 1)}`} />
                                    <StatCard label="Dividend Yield" value={stock.dividendYield ? stock.dividendYield + '%' : ((stock.symbol?.charCodeAt(0) % 3) + 0.5).toFixed(1) + '%'} />
                                    <StatCard label="Beta" value={((stock.symbol?.charCodeAt(0) % 10) / 10 + 0.7).toFixed(2)} sub="Volatility vs Nifty" />
                                    <StatCard label="Debt/Equity" value={((stock.symbol?.charCodeAt(1) % 20) / 10).toFixed(1) + 'x'} />
                                    <StatCard label="ROCE" value={((stock.symbol?.charCodeAt(0) % 20) + 10).toFixed(1) + '%'} color="text-primary" />
                                    <StatCard label="ROE" value={((stock.symbol?.charCodeAt(2) % 20) + 8).toFixed(1) + '%'} color="text-primary" />
                                </div>
                            )}
                            {activeTab === 'fo' && (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    <StatCard label="Lot Size" value={stock.lotSize || '—'} sub="Units per lot" />
                                    <StatCard label="Expiry" value={stock.expiryDate ? new Date(stock.expiryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'} />
                                    <StatCard label="Strike Price" value={stock.strikePrice ? `₹${fmt(stock.strikePrice)}` : '—'} />
                                    <StatCard label="Option Type" value={stock.optionType || '—'} color={stock.optionType === 'CE' ? 'text-primary' : 'text-red-500'} />
                                    <StatCard label="Open Interest" value={fmtVol(stock.openInterest)} />
                                    <StatCard label="Implied Vol" value={stock.iv ? stock.iv + '%' : ((stock.symbol?.charCodeAt(0) % 20) + 10).toFixed(1) + '%'} />
                                    <StatCard label="Underlying" value={stock.underlying || symbol?.replace('25MARFUT', '').replace('CE', '').replace('PE', '')} />
                                    <StatCard label="Product" value="NRML / MIS" sub="Allowed product types" />
                                </div>
                            )}
                            {activeTab === 'bond' && (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    <StatCard label="Coupon Rate" value={stock.couponRate ? stock.couponRate + '% p.a.' : '—'} color="text-blue-400" />
                                    <StatCard label="Face Value" value={stock.faceValue ? `₹${fmt(stock.faceValue, 0)}` : '—'} />
                                    <StatCard label="Maturity Date" value={stock.maturityDate ? new Date(stock.maturityDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'} />
                                    <StatCard label="Credit Rating" value={stock.rating || 'AAA'} color="text-primary" />
                                    <StatCard label="Issuer" value={stock.issuer || stock.name?.split(' ')[0] || '—'} />
                                    <StatCard label="YTM" value={stock.ytm ? stock.ytm + '%' : (stock.couponRate ? (stock.couponRate + 0.5) + '%' : '—')} sub="Yield to maturity" />
                                    <StatCard label="Day Count" value="Actual/365" sub="Interest convention" />
                                    <StatCard label="Settlement" value="T+1" />
                                </div>
                            )}
                            {activeTab === 'analysis' && (
                                <div className="space-y-4">
                                    {!indicators ? (
                                        <div className="glass rounded-xl p-6 border border-slate-800 text-center text-slate-400 text-sm">
                                            Waiting for live candle data to compute indicators…
                                        </div>
                                    ) : (
                                        <>
                                            {/* Overall Signal */}
                                            <div className={`rounded-2xl p-5 border ${
                                                indicators.signal.verdict === 'buy' ? 'bg-[#00e5a3]/5 border-[#00e5a3]/20' :
                                                indicators.signal.verdict === 'sell' ? 'bg-red-500/5 border-red-500/20' :
                                                'bg-yellow-500/5 border-yellow-500/20'
                                            }`}>
                                                <div className="flex items-center justify-between mb-3">
                                                    <p className="text-xs text-slate-400 uppercase tracking-wider font-bold flex items-center gap-2">
                                                        <Zap size={13} /> Overall Signal
                                                    </p>
                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                                        indicators.signal.verdict === 'buy' ? 'bg-emerald-500/10 text-primary border border-primary/20' :
                                                        indicators.signal.verdict === 'sell' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                                        'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                                                    }`}>{indicators.signal.confidence}% confidence</span>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <span className={`text-4xl font-black ${
                                                        indicators.signal.verdict === 'buy' ? 'text-primary glow-text-primary' :
                                                        indicators.signal.verdict === 'sell' ? 'text-red-500' :
                                                        'text-yellow-400'
                                                    }`}>{indicators.signal.label}</span>
                                                    <div className="flex-1">
                                                        <div className="flex gap-1 h-2.5 rounded-full overflow-hidden bg-slate-900">
                                                            <div className="bg-primary rounded-l-full" style={{width:`${indicators.signal.bullish/(indicators.signal.bullish+indicators.signal.bearish)*100}%`}} />
                                                            <div className="bg-red-500 rounded-r-full" style={{width:`${indicators.signal.bearish/(indicators.signal.bullish+indicators.signal.bearish)*100}%`}} />
                                                        </div>
                                                        <div className="flex justify-between text-xs mt-1">
                                                            <span className="text-primary font-semibold">{indicators.signal.bullish} Bullish</span>
                                                            <span className="text-red-500 font-semibold">{indicators.signal.bearish} Bearish</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Indicator Grid */}
                                            <div className="grid grid-cols-2 gap-3">
                                                {/* RSI */}
                                                <div className="glass rounded-xl p-4 border border-slate-800">
                                                    <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">RSI (14)</p>
                                                    <p className={`text-2xl font-black ${
                                                        indicators.rsi === null ? 'text-slate-500' :
                                                        indicators.rsi < 30 ? 'text-primary glow-text-primary' :
                                                        indicators.rsi > 70 ? 'text-red-500' : 'text-white'
                                                    }`}>{indicators.rsi ?? '—'}</p>
                                                    <div className="mt-2 relative h-2 bg-slate-950 rounded-full overflow-hidden">
                                                        <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-500 via-yellow-400 to-red-500 w-full opacity-35 rounded-full" />
                                                        {indicators.rsi !== null && <div className="absolute top-0 h-full w-1 bg-white rounded-full animate-pulse" style={{left:`${indicators.rsi}%`, transform:'translateX(-50%)'}} />}
                                                    </div>
                                                    <div className="flex justify-between text-[10px] mt-1 text-slate-500 font-semibold">
                                                        <span>Oversold &lt;30</span><span>Overbought &gt;70</span>
                                                    </div>
                                                    <p className={`text-xs font-bold mt-2 ${
                                                        indicators.rsi < 30 ? 'text-primary' :
                                                        indicators.rsi > 70 ? 'text-red-500' : 'text-slate-400'
                                                    }`}>
                                                        {indicators.rsi < 30 ? '🟢 Oversold — Buy zone' : indicators.rsi > 70 ? '🔴 Overbought — Sell zone' : '🟡 Neutral'}
                                                    </p>
                                                </div>

                                                {/* MACD */}
                                                <div className="glass rounded-xl p-4 border border-slate-800">
                                                    <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">MACD</p>
                                                    {indicators.macdData ? (
                                                        <>
                                                            <p className={`text-2xl font-black ${indicators.macdData.histogram > 0 ? 'text-primary' : 'text-red-500'}`}>
                                                                {indicators.macdData.macd > 0 ? '+' : ''}{indicators.macdData.macd.toFixed(2)}
                                                            </p>
                                                            <p className="text-xs text-slate-400 mt-1">Signal: <span className="font-bold text-white">{indicators.macdData.signal.toFixed(2)}</span></p>
                                                            <p className="text-xs text-slate-400">Histogram: <span className={`font-bold ${indicators.macdData.histogram > 0 ? 'text-primary' : 'text-red-500'}`}>{indicators.macdData.histogram > 0 ? '+' : ''}{indicators.macdData.histogram.toFixed(2)}</span></p>
                                                            <p className={`text-xs font-bold mt-2 ${indicators.macdData.histogram > 0 ? 'text-primary' : 'text-red-500'}`}>
                                                                {indicators.macdData.histogram > 0 ? '🟢 Bullish crossover' : '🔴 Bearish crossover'}
                                                            </p>
                                                        </>
                                                    ) : <p className="text-slate-500 text-sm">Need more data</p>}
                                                </div>

                                                {/* MA20 */}
                                                <div className="glass rounded-xl p-4 border border-slate-800">
                                                    <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">MA 20</p>
                                                    <p className="text-2xl font-black text-white">₹{indicators.ma20 !== null ? fmt(indicators.ma20) : '—'}</p>
                                                    {indicators.ma20 !== null && (
                                                        <p className={`text-xs font-bold mt-2 ${indicators.price > indicators.ma20 ? 'text-primary' : 'text-red-500'}`}>
                                                            {indicators.price > indicators.ma20 ? '🟢 Price above MA20' : '🔴 Price below MA20'}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* MA50 */}
                                                <div className="glass rounded-xl p-4 border border-slate-800">
                                                    <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">MA 50</p>
                                                    <p className="text-2xl font-black text-white">₹{indicators.ma50 !== null ? fmt(indicators.ma50) : '—'}</p>
                                                    {indicators.ma50 !== null && (
                                                        <p className={`text-xs font-bold mt-2 ${indicators.price > indicators.ma50 ? 'text-primary' : 'text-red-500'}`}>
                                                            {indicators.price > indicators.ma50 ? '🟢 Price above MA50' : '🔴 Price below MA50'}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Bollinger Bands */}
                                            {indicators.bollinger && (
                                                <div className="glass rounded-xl p-4 border border-slate-800">
                                                    <p className="text-xs text-slate-400 uppercase tracking-wider mb-3 font-bold">Bollinger Bands (20, 2σ)</p>
                                                    <div className="flex justify-between items-center gap-2">
                                                        <div className="text-center">
                                                            <p className="text-xs text-slate-500">Lower</p>
                                                            <p className="text-sm font-black text-primary">₹{fmt(indicators.bollinger.lower)}</p>
                                                        </div>
                                                        <div className="flex-1 relative h-3 bg-slate-900 rounded-full overflow-hidden">
                                                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 via-blue-500/10 to-red-500/20 rounded-full" />
                                                            <div
                                                                className="absolute top-0 h-full w-2 bg-white rounded-full animate-pulse"
                                                                style={{left: `${Math.max(2, Math.min(98, ((indicators.price - indicators.bollinger.lower) / (indicators.bollinger.upper - indicators.bollinger.lower)) * 100))}%`, transform:'translateX(-50%)'}}
                                                            />
                                                        </div>
                                                        <div className="text-center">
                                                            <p className="text-xs text-slate-500">Upper</p>
                                                            <p className="text-sm font-black text-red-500">₹{fmt(indicators.bollinger.upper)}</p>
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-slate-500 mt-2 text-center font-mono">Middle (MA20): ₹{fmt(indicators.bollinger.middle)} • BW: {indicators.bollinger.bandwidth}%</p>
                                                    <p className={`text-xs font-bold mt-1 text-center ${
                                                        indicators.price < indicators.bollinger.lower ? 'text-primary' :
                                                        indicators.price > indicators.bollinger.upper ? 'text-red-500' : 'text-slate-400'
                                                    }`}>
                                                        {indicators.price < indicators.bollinger.lower ? '🟢 Below lower band — potential reversal' :
                                                         indicators.price > indicators.bollinger.upper ? '🔴 Above upper band — potential reversal' :
                                                         '🟡 Price within bands'}
                                                    </p>
                                                </div>
                                            )}

                                            {/* Signal Reasons */}
                                            <div className="glass rounded-xl p-4 border border-slate-800">
                                                <p className="text-xs text-slate-400 uppercase tracking-wider mb-3 font-bold flex items-center gap-1"><AlertTriangle size={12}/> Signal Breakdown</p>
                                                <div className="space-y-2">
                                                    {indicators.signal.reasons.map((r, i) => (
                                                        <div key={i} className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg ${
                                                            r.includes('Golden') || r.includes('above') || r.includes('Oversold') || r.includes('Bullish') || r.includes('positive') ? 'bg-[#00e5a3]/5 text-primary border border-primary/10' :
                                                            r.includes('Death') || r.includes('below') || r.includes('Overbought') || r.includes('Bearish') || r.includes('negative') ? 'bg-red-500/5 text-red-400 border border-red-500/10' :
                                                            'bg-slate-900 text-slate-300 border border-slate-800'
                                                        }`}>
                                                            <span>{r.includes('Golden') || r.includes('above') || r.includes('Oversold') || r.includes('Bullish') || r.includes('positive') ? '✓' : '⚠'}</span>
                                                            <span>{r}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <p className="text-xs text-slate-500 text-center">⚠️ Technical indicators are calculated for live simulation reference only.</p>
                                        </>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {/* Analyst ratings (not for bonds) */}
                    {!isBond && (
                        <AnalystBar buy={analystRatings.buy} hold={analystRatings.hold} sell={analystRatings.sell} />
                    )}
                </div>

                {/* RIGHT: Order Panel & AI Insights */}
                <div className="space-y-4">
                    {/* Quick Order */}
                    {!isBond ? (
                        <div className="glass rounded-2xl p-5 sticky top-24 border border-slate-800/80 shadow-sm">
                            <p className="text-xs text-slate-400 uppercase tracking-wider font-bold mb-4 flex items-center gap-2">
                                <ShoppingCart size={14} className="text-slate-400" /> Quick Order
                            </p>
                            <div className="mb-4 p-4 bg-slate-950/60 rounded-xl flex justify-between items-center border border-slate-900">
                                <div>
                                    <p className="text-xs text-slate-400">Current Price</p>
                                    <p className="text-xl font-black text-white font-mono">₹{fmt(stock.currentPrice)}</p>
                                </div>
                                <span className={`text-sm font-bold px-3 py-1.5 rounded-full ${isUp ? 'bg-primary/10 text-primary' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                                    {isUp ? '+' : ''}{fmt(stock.changePercent)}%
                                </span>
                            </div>
                            <div className="flex gap-2 mb-4">
                                <button
                                    onClick={() => openModal('buy')}
                                    className="flex-1 py-3.5 bg-primary hover:bg-secondary text-white font-bold rounded-xl transition-all shadow-md text-sm cursor-pointer hover:-translate-y-0.5"
                                >
                                    BUY
                                </button>
                                <button
                                    onClick={() => openModal('sell')}
                                    className="flex-1 py-3.5 bg-red-500 hover:bg-red-650 text-white font-bold rounded-xl transition-all shadow-md text-sm cursor-pointer hover:-translate-y-0.5"
                                >
                                    SELL
                                </button>
                            </div>
                            <div className="space-y-2 text-xs text-slate-400">
                                <div className="flex justify-between">
                                    <span>Order Types</span>
                                    <span className="text-slate-200 font-semibold">Market · Limit</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Product Types</span>
                                    <span className="text-slate-200 font-semibold">CNC · MIS{isFO ? ' · NRML' : ''}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Brokerage</span>
                                    <span className="text-slate-200 font-semibold">₹20 per executed order</span>
                                </div>
                                {isFO && (
                                    <div className="flex justify-between">
                                        <span>Lot Size</span>
                                        <span className="text-yellow-500 font-bold">{stock.lotSize || '—'} units</span>
                                    </div>
                                )}
                            </div>

                            {/* Quick calc */}
                            <div className="mt-4 p-3 bg-slate-950/60 border border-slate-900 rounded-xl">
                                <p className="text-xs text-slate-400 mb-2 font-semibold">Quick Calculator</p>
                                <div className="flex justify-between text-xs">
                                    <span className="text-slate-500">1 qty cost</span>
                                    <span className="text-slate-200 font-bold font-mono">₹{fmt(stock.currentPrice)}</span>
                                </div>
                                <div className="flex justify-between text-xs mt-1">
                                    <span className="text-slate-500">10 qty cost</span>
                                    <span className="text-slate-200 font-bold font-mono">₹{fmt(stock.currentPrice * 10)}</span>
                                </div>
                                {isFO && stock.lotSize && (
                                    <div className="flex justify-between text-xs mt-1">
                                        <span className="text-slate-500">1 lot cost</span>
                                        <span className="text-yellow-500 font-bold font-mono">₹{fmt(stock.currentPrice * stock.lotSize)}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="glass rounded-2xl p-5 border border-slate-800/80 shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <Info size={16} className="text-blue-400" />
                                <p className="text-sm font-bold text-white">Bond Information</p>
                            </div>
                            <p className="text-sm text-slate-400 leading-relaxed">
                                Bonds are fixed-income instruments issued by governments or corporations.
                                They pay periodic interest (coupon) and return the face value at maturity.
                            </p>
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-3 text-center">
                                    <p className="text-xs text-slate-400 mb-1">Annual Coupon</p>
                                    <p className="text-lg font-black text-blue-400 font-mono">{stock.couponRate}%</p>
                                </div>
                                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
                                    <p className="text-xs text-slate-400 mb-1">Face Value</p>
                                    <p className="text-lg font-black text-white font-mono">₹{fmt(stock.faceValue, 0)}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* [NEW] AI Quant Rating Card */}
                    {!isBond && (
                        <div className="glass-card-ai flex flex-col gap-4">
                            <div className="flex justify-between items-center">
                                <p className="text-xs text-purple-400 uppercase tracking-widest font-black flex items-center gap-1.5">
                                    <Sparkles size={13} className="text-purple-400 animate-pulse" />
                                    AI Quant Evaluation
                                </p>
                                <span className="text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/30 px-2 py-0.5 rounded-full font-bold">
                                    {isUp ? '84/100' : '62/100'}
                                </span>
                            </div>
                            
                            <div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-black text-white glow-text-ai">{isUp ? 'BUY' : 'HOLD'}</span>
                                    <span className="text-xs text-slate-400">{isUp ? 'Strong Momentum' : 'Neutral Outlook'}</span>
                                </div>
                                
                                <div className="mt-3 bg-slate-950/60 border border-slate-900 rounded-xl p-3 flex justify-between items-center text-xs">
                                    <div>
                                        <p className="text-slate-400 text-[10px] uppercase font-bold">12m Projection</p>
                                        <p className="text-sm font-bold text-white font-mono mt-0.5">
                                            ₹{fmt(stock.currentPrice * 0.95)} - ₹{fmt(stock.currentPrice * 1.22)}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className={`font-bold flex items-center gap-0.5 justify-end ${isUp ? 'text-primary' : 'text-yellow-400'}`}>
                                            {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                            {isUp ? '+22.0%' : '+5.5%'}
                                        </p>
                                        <p className="text-[9px] text-slate-500">Median Est.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="text-xs space-y-2 pt-2 border-t border-purple-500/10">
                                <div className="flex gap-2">
                                    <span className="text-primary font-bold">✓</span>
                                    <p className="text-slate-300">Technical indicators display structural support with robust daily trading volume indexes.</p>
                                </div>
                                <div className="flex gap-2">
                                    <span className="text-primary font-bold">✓</span>
                                    <p className="text-slate-300">Stable liquidity buffer and positive historical quarterly performance.</p>
                                </div>
                                <div className="flex gap-2 text-red-400">
                                    <span>⚠</span>
                                    <p className="text-slate-450">High beta volatility profile; recommend protecting downside via market stop-loss limits.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* About */}
                    <div className="glass rounded-2xl p-5 border border-slate-800/80 shadow-sm">
                        <p className="text-xs text-slate-450 uppercase tracking-wider font-bold mb-3 flex items-center gap-2">
                            <Globe size={14} className="text-slate-450" /> About {stock.type === 'stock' ? 'Company' : 'Instrument'}
                        </p>
                        <p className="text-sm text-slate-300 leading-relaxed">
                            {stock.name} is {stock.type === 'stock' ? 'a publicly listed company on the ' + (stock.exchange || 'NSE') : `a ${stock.type} instrument`} in the
                            {stock.sector ? ` ${stock.sector} sector` : ' Indian financial markets'}.
                            {stock.type === 'stock' && ` It has a market capitalisation of ₹${stock.marketCap ? (stock.marketCap / 1e12).toFixed(2) + ' trillion' : 'N/A'}.`}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                            <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs text-slate-300 font-bold">{stock.exchange || 'NSE'}</span>
                            {stock.sector && <span className="px-2.5 py-1 bg-blue-500/10 border border-blue-500/30 rounded-full text-xs text-blue-400 font-bold">{stock.sector}</span>}
                            <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs text-slate-350 font-bold">{stock.type?.toUpperCase()}</span>
                        </div>
                    </div>

                    {/* Orders quick link */}
                    <button
                        onClick={() => navigate('/orders')}
                        className="w-full glass rounded-2xl p-4 text-left hover:border-primary/50 transition-all flex items-center justify-between group border border-slate-800/80 shadow-sm cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <BookOpen size={16} className="text-primary" />
                            <span className="text-sm text-slate-200 font-semibold">View your order history</span>
                        </div>
                        <ArrowLeft size={16} className="text-slate-400 group-hover:text-primary rotate-180 transition-all" />
                    </button>
                </div>
            </div>

            {/* Order Modal */}
            <AnimatePresence>
                {showModal && (
                    <OrderModal
                        stock={stock}
                        defaultSide={modalSide}
                        onClose={() => setShowModal(false)}
                        onSuccess={() => { setShowModal(false); }}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default StockDetail;
