import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, ReferenceLine
} from 'recharts';
import {
    ArrowLeft, TrendingUp, TrendingDown, ShoppingCart, DollarSign,
    BarChart2, Globe, Activity, Info, RefreshCw, BookOpen
} from 'lucide-react';
import OrderModal from '../components/OrderModal';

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
        <div className="glass rounded-xl p-3 text-xs shadow-xl border border-white/10">
            <p className="text-gray-400 mb-1">{label}</p>
            <p className="text-white font-bold text-sm">₹{fmt(payload[0]?.value)}</p>
            {payload[0]?.payload?.volume && (
                <p className="text-gray-500 mt-0.5">Vol: {fmtVol(payload[0].payload.volume)}</p>
            )}
        </div>
    );
};

const StatCard = ({ label, value, sub, color }) => (
    <div className="glass rounded-xl p-4">
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1.5">{label}</p>
        <p className={`text-base font-black ${color || 'text-white'} leading-tight`}>{value}</p>
        {sub && <p className="text-xs text-gray-600 mt-0.5">{sub}</p>}
    </div>
);

const AnalystBar = ({ buy, hold, sell }) => {
    const total = buy + hold + sell || 1;
    return (
        <div className="glass rounded-xl p-5">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-4">Analyst Consensus</p>
            <div className="flex gap-1 h-3 rounded-full overflow-hidden mb-3">
                <div className="bg-emerald-500 rounded-l-full transition-all" style={{ width: `${buy / total * 100}%` }} />
                <div className="bg-yellow-500 transition-all" style={{ width: `${hold / total * 100}%` }} />
                <div className="bg-red-500 rounded-r-full transition-all" style={{ width: `${sell / total * 100}%` }} />
            </div>
            <div className="flex justify-between text-xs">
                <span className="text-emerald-400 font-bold">Buy {buy}</span>
                <span className="text-yellow-400 font-bold">Hold {hold}</span>
                <span className="text-red-400 font-bold">Sell {sell}</span>
            </div>
        </div>
    );
};

const StockDetail = () => {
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
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/stocks/${symbol}`);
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
        intervalRef.current = setInterval(() => fetchStock(true), 2200);
        return () => clearInterval(intervalRef.current);
    }, [fetchStock]);

    const openModal = (side) => {
        if (!localStorage.getItem('token')) { alert('Please sign in to trade.'); return; }
        setModalSide(side);
        setShowModal(true);
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
                <p className="text-gray-500 text-sm">Loading {symbol}...</p>
            </div>
        </div>
    );

    if (!stock) return (
        <div className="min-h-screen flex items-center justify-center text-gray-400">
            <div className="text-center">
                <p className="text-xl font-bold text-white mb-2">Instrument not found</p>
                <p className="text-gray-500 mb-6">"{symbol}" could not be loaded</p>
                <button onClick={() => navigate('/markets')} className="px-6 py-2 bg-emerald-500/20 text-emerald-400 rounded-xl hover:bg-emerald-500/30 transition-colors">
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
                    <button onClick={() => navigate('/markets')} className="p-2 glass rounded-xl hover:bg-white/10 transition-colors">
                        <ArrowLeft size={18} />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-2xl font-black text-white font-mono">{stock.symbol}</h1>
                            <span className="px-2.5 py-1 bg-white/8 rounded-full text-xs text-gray-400 border border-white/10 uppercase">{stock.type}</span>
                            <span className="px-2.5 py-1 bg-white/5 rounded-full text-xs text-gray-500 border border-white/8">{stock.exchange || 'NSE'}</span>
                            {stock.sector && <span className="px-2.5 py-1 bg-blue-500/10 rounded-full text-xs text-blue-400 border border-blue-500/20">{stock.sector}</span>}
                        </div>
                        <p className="text-gray-400 text-sm mt-1">{stock.name}</p>
                    </div>
                </div>
                <button onClick={() => fetchStock()} className="p-2 glass rounded-xl hover:bg-white/10 transition-colors" title="Refresh">
                    <RefreshCw size={15} className="text-gray-400" />
                </button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* LEFT: price + chart + stats */}
                <div className="xl:col-span-2 space-y-4">
                    {/* Price Banner */}
                    <div className={`glass rounded-2xl p-6 transition-all ${priceChange === 'up' ? 'price-flash-up' : priceChange === 'down' ? 'price-flash-down' : ''}`}>
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                            <div>
                                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Last Traded Price</p>
                                <p className="text-5xl font-black text-white font-mono leading-none">
                                    ₹{fmt(stock.currentPrice)}
                                </p>
                                <div className="flex items-center gap-3 mt-3 flex-wrap">
                                    <span className={`flex items-center gap-1.5 text-base font-bold ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {isUp ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                                        {isUp ? '+' : ''}₹{fmt(stock.change)}
                                        <span className={isUp ? 'stat-up' : 'stat-down'}>
                                            {isUp ? '+' : ''}{fmt(stock.changePercent)}%
                                        </span>
                                    </span>
                                    <span className="text-xs text-gray-500">vs prev close ₹{fmt(prevClose)}</span>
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
                                        <p className="text-xs text-gray-600 mb-0.5">{l}</p>
                                        <p className="text-sm font-bold text-white font-mono">₹{fmt(v)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Chart */}
                    {chartData.length > 0 && (
                        <div className="glass rounded-2xl p-5">
                            <div className="flex justify-between items-center mb-4">
                                <p className="text-sm font-bold text-white flex items-center gap-2">
                                    <Activity size={14} className="text-emerald-400" />
                                    Intraday Chart
                                </p>
                                <div className="flex gap-1 bg-white/5 p-1 rounded-lg">
                                    {CHART_RANGES.map(r => (
                                        <button key={r.key} className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${chartRange === r.key ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'}`}>
                                            {r.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <ResponsiveContainer width="100%" height={240}>
                                <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={isUp ? '#10b981' : '#ef4444'} stopOpacity={0.25} />
                                            <stop offset="95%" stopColor={isUp ? '#10b981' : '#ef4444'} stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                                    <XAxis dataKey="time" tick={{ fill: '#4b5563', fontSize: 10 }} axisLine={false} tickLine={false} />
                                    <YAxis domain={[chartMin, chartMax]} tick={{ fill: '#4b5563', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => '₹' + v.toLocaleString('en-IN', { maximumFractionDigits: 0 })} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <ReferenceLine y={prevClose} stroke="rgba(255,255,255,0.15)" strokeDasharray="6 3" />
                                    <Area
                                        type="monotone"
                                        dataKey="close"
                                        stroke={isUp ? '#10b981' : '#ef4444'}
                                        strokeWidth={2}
                                        fill="url(#priceGrad)"
                                        dot={false}
                                        activeDot={{ r: 4, fill: isUp ? '#10b981' : '#ef4444', strokeWidth: 0 }}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                            <p className="text-center text-xs text-gray-700 mt-2">Dashed line = Previous Close (₹{fmt(prevClose)})</p>
                        </div>
                    )}

                    {/* Tabs: Overview / Fundamentals / F&O Info */}
                    <div className="flex gap-1 bg-white/4 p-1 rounded-xl mb-0">
                        {[
                            { key: 'overview', label: 'Overview' },
                            { key: 'fundamentals', label: 'Fundamentals' },
                            ...(isFO ? [{ key: 'fo', label: 'F&O Details' }] : []),
                            ...(isBond ? [{ key: 'bond', label: 'Bond Info' }] : []),
                        ].map(t => (
                            <button
                                key={t.key}
                                onClick={() => setActiveTab(t.key)}
                                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === t.key ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'}`}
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
                                    <StatCard label="52W High" value={`₹${fmt(stock.high52w)}`} color="text-emerald-400" />
                                    <StatCard label="52W Low" value={`₹${fmt(stock.low52w)}`} color="text-red-400" />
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
                                    <StatCard label="ROCE" value={((stock.symbol?.charCodeAt(0) % 20) + 10).toFixed(1) + '%'} color="text-emerald-400" />
                                    <StatCard label="ROE" value={((stock.symbol?.charCodeAt(2) % 20) + 8).toFixed(1) + '%'} color="text-emerald-400" />
                                </div>
                            )}
                            {activeTab === 'fo' && (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    <StatCard label="Lot Size" value={stock.lotSize || '—'} sub="Units per lot" />
                                    <StatCard label="Expiry" value={stock.expiryDate ? new Date(stock.expiryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'} />
                                    <StatCard label="Strike Price" value={stock.strikePrice ? `₹${fmt(stock.strikePrice)}` : '—'} />
                                    <StatCard label="Option Type" value={stock.optionType || '—'} color={stock.optionType === 'CE' ? 'text-emerald-400' : 'text-red-400'} />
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
                                    <StatCard label="Credit Rating" value={stock.rating || 'AAA'} color="text-emerald-400" />
                                    <StatCard label="Issuer" value={stock.issuer || stock.name?.split(' ')[0] || '—'} />
                                    <StatCard label="YTM" value={stock.ytm ? stock.ytm + '%' : (stock.couponRate ? (stock.couponRate + 0.5) + '%' : '—')} sub="Yield to maturity" />
                                    <StatCard label="Day Count" value="Actual/365" sub="Interest convention" />
                                    <StatCard label="Settlement" value="T+1" />
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {/* Analyst ratings (not for bonds) */}
                    {!isBond && (
                        <AnalystBar buy={analystRatings.buy} hold={analystRatings.hold} sell={analystRatings.sell} />
                    )}
                </div>

                {/* RIGHT: Order Panel */}
                <div className="space-y-4">
                    {/* Quick Order */}
                    {!isBond ? (
                        <div className="glass rounded-2xl p-5 sticky top-32">
                            <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-4 flex items-center gap-2">
                                <ShoppingCart size={13} /> Quick Order
                            </p>
                            <div className="mb-4 p-4 bg-white/4 rounded-xl flex justify-between items-center">
                                <div>
                                    <p className="text-xs text-gray-500">Current Price</p>
                                    <p className="text-xl font-black text-white font-mono">₹{fmt(stock.currentPrice)}</p>
                                </div>
                                <span className={`text-sm font-bold px-3 py-1.5 rounded-full ${isUp ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                    {isUp ? '+' : ''}{fmt(stock.changePercent)}%
                                </span>
                            </div>
                            <div className="flex gap-2 mb-4">
                                <button
                                    onClick={() => openModal('buy')}
                                    className="flex-1 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black rounded-xl transition-all hover:scale-[1.02] shadow-lg shadow-emerald-500/25 text-sm"
                                >
                                    BUY
                                </button>
                                <button
                                    onClick={() => openModal('sell')}
                                    className="flex-1 py-3.5 bg-red-500 hover:bg-red-400 text-white font-black rounded-xl transition-all hover:scale-[1.02] shadow-lg shadow-red-500/25 text-sm"
                                >
                                    SELL
                                </button>
                            </div>
                            <div className="space-y-2 text-xs text-gray-500">
                                <div className="flex justify-between">
                                    <span>Order Types</span>
                                    <span className="text-gray-300">Market · Limit · SL · SL-M</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Product Types</span>
                                    <span className="text-gray-300">CNC · MIS{isFO ? ' · NRML' : ''}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Brokerage</span>
                                    <span className="text-gray-300">0.03% of trade value</span>
                                </div>
                                {isFO && (
                                    <div className="flex justify-between">
                                        <span>Lot Size</span>
                                        <span className="text-yellow-400 font-bold">{stock.lotSize || '—'} units</span>
                                    </div>
                                )}
                            </div>

                            {/* Quick calc */}
                            <div className="mt-4 p-3 bg-emerald-500/6 border border-emerald-500/15 rounded-xl">
                                <p className="text-xs text-gray-500 mb-2 font-semibold">Quick Calculator</p>
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-400">1 qty cost</span>
                                    <span className="text-white font-bold">₹{fmt(stock.currentPrice)}</span>
                                </div>
                                <div className="flex justify-between text-xs mt-1">
                                    <span className="text-gray-400">10 qty cost</span>
                                    <span className="text-white font-bold">₹{fmt(stock.currentPrice * 10)}</span>
                                </div>
                                {isFO && stock.lotSize && (
                                    <div className="flex justify-between text-xs mt-1">
                                        <span className="text-gray-400">1 lot cost</span>
                                        <span className="text-yellow-400 font-bold">₹{fmt(stock.currentPrice * stock.lotSize)}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="glass rounded-2xl p-5">
                            <div className="flex items-center gap-2 mb-4">
                                <Info size={16} className="text-blue-400" />
                                <p className="text-sm font-bold text-white">Bond Information</p>
                            </div>
                            <p className="text-sm text-gray-400 leading-relaxed">
                                Bonds are fixed-income instruments issued by governments or corporations.
                                They pay periodic interest (coupon) and return the face value at maturity.
                            </p>
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-center">
                                    <p className="text-xs text-gray-500 mb-1">Annual Coupon</p>
                                    <p className="text-lg font-black text-blue-400">{stock.couponRate}%</p>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                                    <p className="text-xs text-gray-500 mb-1">Face Value</p>
                                    <p className="text-lg font-black text-white">₹{fmt(stock.faceValue, 0)}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* About */}
                    <div className="glass rounded-2xl p-5">
                        <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-3 flex items-center gap-2">
                            <Globe size={13} /> About {stock.type === 'stock' ? 'Company' : 'Instrument'}
                        </p>
                        <p className="text-sm text-gray-400 leading-relaxed">
                            {stock.name} is {stock.type === 'stock' ? 'a publicly listed company on the ' + (stock.exchange || 'NSE') : `a ${stock.type} instrument`} in the
                            {stock.sector ? ` ${stock.sector} sector` : ' Indian financial markets'}.
                            {stock.type === 'stock' && ` It has a market capitalisation of ₹${stock.marketCap ? (stock.marketCap / 1e12).toFixed(2) + ' trillion' : 'N/A'}.`}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            <span className="px-2.5 py-1 bg-white/5 rounded-full text-xs text-gray-500 border border-white/8">{stock.exchange || 'NSE'}</span>
                            {stock.sector && <span className="px-2.5 py-1 bg-blue-500/10 rounded-full text-xs text-blue-400 border border-blue-500/15">{stock.sector}</span>}
                            <span className="px-2.5 py-1 bg-white/5 rounded-full text-xs text-gray-500 border border-white/8">{stock.type?.toUpperCase()}</span>
                        </div>
                    </div>

                    {/* Orders quick link */}
                    <button
                        onClick={() => navigate('/orders')}
                        className="w-full glass rounded-2xl p-4 text-left hover:border-white/15 transition-all flex items-center justify-between group"
                    >
                        <div className="flex items-center gap-3">
                            <BookOpen size={16} className="text-gray-400" />
                            <span className="text-sm text-gray-300">View your order history</span>
                        </div>
                        <ArrowLeft size={14} className="text-gray-600 group-hover:text-gray-300 rotate-180 transition-all" />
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
