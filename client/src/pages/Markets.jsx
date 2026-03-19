import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Search, TrendingUp, TrendingDown, BarChart2, Activity,
    RefreshCw, ChevronUp, ChevronDown, Filter, Zap
} from 'lucide-react';

const INDEX_SYMBOLS = [
    { symbol: 'NIFTY 50', label: 'NIFTY 50' },
    { symbol: 'BANK NIFTY', label: 'BANK NIFTY' },
    { symbol: 'GOLDBEES', label: 'GOLD ETF' },
    { symbol: 'NIFTYBEES', label: 'NIFTY ETF' },
];

// Mini SVG sparkline: last N prices drawn as a polyline
const MiniSparkline = ({ prices, isUp }) => {
    if (!prices || prices.length < 2) return <span className="text-gray-700 font-mono text-xs">—</span>;
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;
    const w = 48, h = 20;
    const pts = prices.map((p, i) => {
        const x = (i / (prices.length - 1)) * w;
        const y = h - ((p - min) / range) * (h - 2) - 1;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return (
        <svg width={w} height={h} className="overflow-visible">
            <polyline points={pts} fill="none" stroke={isUp ? '#10b981' : '#ef4444'} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
    );
};

// Live index bar at the top of the Markets page
const LiveIndexBar = () => {
    const [indices, setIndices] = useState([]);
    const fetch = useCallback(async () => {
        try {
            const res = await api.get('/api/stocks');
            const found = INDEX_SYMBOLS.map(idx => {
                const s = res.data.find(d => d.symbol === idx.symbol);
                return s ? { ...s, label: idx.label } : null;
            }).filter(Boolean);
            setIndices(found);
        } catch { }
    }, []);
    useEffect(() => { fetch(); const id = setInterval(fetch, 2500); return () => clearInterval(id); }, [fetch]);

    if (indices.length === 0) return null;
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {indices.map(idx => {
                const isUp = idx.changePercent >= 0;
                return (
                    <div key={idx.symbol} className="glass rounded-xl px-4 py-3 flex items-center justify-between gap-3">
                        <div>
                            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-0.5">{idx.label}</p>
                            <p className="text-base font-black text-white font-mono">₹{idx.currentPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                        </div>
                        <div className="text-right">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isUp ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                                {isUp ? '+' : ''}{idx.changePercent?.toFixed(2)}%
                            </span>
                            <div className="flex justify-end mt-1">
                                {isUp ? <TrendingUp size={12} className="text-emerald-500" /> : <TrendingDown size={12} className="text-red-500" />}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

const TABS = [
    { key: 'stock', label: 'Stocks', icon: TrendingUp },
    { key: 'etf', label: 'ETFs', icon: Activity },
    { key: 'bond', label: 'Bonds', icon: BarChart2 },
    { key: 'futures', label: 'Futures', icon: ChevronUp },
    { key: 'options', label: 'Options', icon: ChevronDown },
];

const SORT_OPTIONS = [
    { key: 'symbol', label: 'Symbol' },
    { key: 'currentPrice', label: 'Price' },
    { key: 'changePercent', label: '% Change' },
    { key: 'volume', label: 'Volume' },
];

const fmt = (v, d = 2) => v != null ? v.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—';
const fmtVol = (v) => {
    if (!v) return '—';
    if (v >= 1e7) return (v / 1e7).toFixed(1) + ' Cr';
    if (v >= 1e5) return (v / 1e5).toFixed(1) + ' L';
    return v.toLocaleString('en-IN');
};

const MarketBreadth = ({ stocks }) => {
    const advances = stocks.filter(s => s.changePercent > 0).length;
    const declines = stocks.filter(s => s.changePercent < 0).length;
    const unchanged = stocks.length - advances - declines;
    const pct = stocks.length ? (advances / stocks.length * 100) : 50;

    return (
        <div className="glass rounded-2xl px-5 py-4 flex items-center gap-6 flex-wrap">
            <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Market Breadth</span>
            </div>
            <div className="flex items-center gap-3 flex-1 min-w-48">
                <span className="text-sm font-bold text-emerald-400">▲ {advances}</span>
                <div className="flex-1 h-2 bg-red-500/30 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-sm font-bold text-red-400">▼ {declines}</span>
            </div>
            <div className="text-xs text-gray-500">Unchanged: <span className="text-gray-300 font-semibold">{unchanged}</span></div>
            <div className="text-xs text-gray-500">Advances: <span className="text-emerald-400 font-semibold">{pct.toFixed(0)}%</span></div>
        </div>
    );
};

const SectorPill = ({ sector, active, onClick }) => (
    <button
        onClick={onClick}
        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap border ${active ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-white/4 text-gray-400 border-white/8 hover:bg-white/8 hover:text-gray-200'}`}
    >
        {sector}
    </button>
);

const StockRow = ({ s, flash, sparkPrices, onClick }) => {
    const isUp = s.changePercent >= 0;
    const flashCls = flash === 'up' ? 'price-flash-up' : flash === 'down' ? 'price-flash-down' : '';

    return (
        <tr
            onClick={onClick}
            className={`market-row cursor-pointer border-b border-white/4 ${flashCls}`}
        >
            <td className="px-4 py-3.5">
                <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black ${isUp ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                        {s.symbol.slice(0, 2)}
                    </div>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <p className="font-bold text-white text-sm font-mono">{s.symbol}</p>
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter ${s.exchange?.includes('NSI') || s.exchange?.includes('NSE') ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'}`}>
                                {s.exchange?.includes('NSI') || s.exchange?.includes('NSE') ? 'NSE' : 'BSE'}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 truncate max-w-[140px]">{s.name}</p>
                    </div>
                </div>
            </td>
            <td className="px-4 py-3.5 text-right">
                <p className="text-sm font-black text-white font-mono">₹{fmt(s.currentPrice)}</p>
            </td>
            <td className="px-4 py-3.5 text-right">
                <p className={`text-sm font-bold font-mono ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                    {isUp ? '+' : ''}{fmt(s.change)}
                </p>
            </td>
            <td className="px-4 py-3.5 text-right">
                <span className={isUp ? 'stat-up' : 'stat-down'}>
                    {isUp ? '+' : ''}{fmt(s.changePercent)}%
                </span>
            </td>
            <td className="px-4 py-3.5 text-right text-xs text-gray-400 font-mono hidden md:table-cell">{fmtVol(s.volume)}</td>
            <td className="px-4 py-3.5 text-right hidden lg:table-cell">
                <div className="flex justify-end pr-2">
                    <MiniSparkline prices={sparkPrices} isUp={isUp} />
                </div>
            </td>
            {/* Extra columns for bonds/F&O */}
            <td className="px-4 py-3.5 text-right text-xs text-gray-400 hidden lg:table-cell">
                {s.type === 'bond' && s.couponRate ? (
                    <span className="text-blue-400 font-semibold">{s.couponRate}% p.a.</span>
                ) : s.openInterest ? (
                    <span className="text-purple-400 font-mono">{fmtVol(s.openInterest)}</span>
                ) : s.marketCap ? (
                    <span className="text-gray-300 font-mono">₹{(s.marketCap / 1e12).toFixed(1)}T</span>
                ) : '—'}
            </td>
            <td className="px-4 py-3.5 text-right text-xs text-gray-500 hidden xl:table-cell">
                {s.type === 'bond' ? (s.maturityDate ? new Date(s.maturityDate).getFullYear() + ' maturity' : '—') :
                    s.expiryDate ? new Date(s.expiryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) :
                        s.exchange || 'NSE'}
            </td>
        </tr>
    );
};

const Markets = () => {
    const [activeTab, setActiveTab] = useState('stock');
    const [stocks, setStocks] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [flashMap, setFlashMap] = useState({});
    const [lastPrices, setLastPrices] = useState({});
    const [sortBy, setSortBy] = useState('changePercent');
    const [sortDir, setSortDir] = useState('desc');
    const [sectorFilter, setSectorFilter] = useState('All');
    const [lastUpdated, setLastUpdated] = useState(null);
    const [priceHistory, setPriceHistory] = useState({}); // symbol → last 8 prices
    const intervalRef = useRef(null);
    const navigate = useNavigate();

    const fetchStocks = useCallback(async (silent = false, q = '') => {
        if (!silent) setLoading(true);
        try {
            const res = await api.get(`/api/stocks?type=${activeTab}&search=${q}`);
            const data = res.data;

            setStocks(prev => {
                const newFlash = {};
                data.forEach(s => {
                    const old = prev.find(p => p.symbol === s.symbol);
                    if (old && old.currentPrice !== s.currentPrice) {
                        newFlash[s.symbol] = s.currentPrice > old.currentPrice ? 'up' : 'down';
                    }
                });
                if (Object.keys(newFlash).length) {
                    setFlashMap(newFlash);
                    setTimeout(() => setFlashMap({}), 750);
                }
                return data;
            });

            // Track price history (last 8 ticks per symbol)
            setPriceHistory(prev => {
                const next = { ...prev };
                data.forEach(s => {
                    const hist = prev[s.symbol] || [];
                    next[s.symbol] = [...hist, s.currentPrice].slice(-8);
                });
                return next;
            });

            setLastUpdated(new Date());
        } catch { }
        finally { if (!silent) setLoading(false); }
    }, [activeTab]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchStocks(false, search);
        }, 500); // Debounce search

        return () => clearTimeout(timer);
    }, [search, fetchStocks]);

    useEffect(() => {
        const interval = setInterval(() => fetchStocks(true, search), 5000);
        return () => clearInterval(interval);
    }, [fetchStocks, search]);

    // Unique sectors from current stocks
    const sectors = useMemo(() => {
        const s = [...new Set(stocks.map(s => s.sector).filter(Boolean))];
        return ['All', ...s];
    }, [stocks]);

    const filtered = useMemo(() => {
        let data = stocks;
        if (search) {
            const q = search.toLowerCase();
            data = data.filter(s => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q));
        }
        if (sectorFilter !== 'All') {
            data = data.filter(s => s.sector === sectorFilter);
        }
        return [...data].sort((a, b) => {
            const av = a[sortBy] ?? 0;
            const bv = b[sortBy] ?? 0;
            if (typeof av === 'string') return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
            return sortDir === 'asc' ? av - bv : bv - av;
        });
    }, [stocks, search, sectorFilter, sortBy, sortDir]);

    const toggleSort = (key) => {
        if (sortBy === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortBy(key); setSortDir('desc'); }
    };

    const advances = stocks.filter(s => s.changePercent > 0).length;
    const declines = stocks.filter(s => s.changePercent < 0).length;

    const colHeader = (key, label) => (
        <th
            className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-200 transition-colors select-none"
            onClick={() => toggleSort(key)}
        >
            <span className="inline-flex items-center gap-1 justify-end">
                {label}
                {sortBy === key && (sortDir === 'asc' ? <ChevronUp size={10} /> : <ChevronDown size={10} />)}
            </span>
        </th>
    );

    const extraColLabel = () => {
        if (activeTab === 'bond') return 'Coupon';
        if (activeTab === 'futures' || activeTab === 'options') return 'OI';
        return 'Mkt Cap';
    };

    const extraColLabel2 = () => {
        if (activeTab === 'bond') return 'Maturity';
        if (activeTab === 'futures' || activeTab === 'options') return 'Expiry';
        return 'Exchange';
    };

    return (
        <div className="max-w-screen-xl mx-auto px-4 py-8">
            {/* Live Index Bar */}
            <LiveIndexBar />

            {/* Header */}
            <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <h1 className="text-3xl font-black text-white">Markets</h1>
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                            <Zap size={10} className="text-emerald-400" />
                            <span className="text-xs text-emerald-400 font-bold">LIVE</span>
                        </span>
                    </div>
                    <p className="text-gray-400 text-sm">Live prices across all asset classes · Auto-refreshes every 2.5s</p>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                        {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString('en-IN')}` : 'Connecting...'}
                    </span>
                    <button onClick={() => fetchStocks()} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                        <RefreshCw size={13} className="text-gray-400" />
                    </button>
                </div>
            </div>

            {/* Market Breadth */}
            {stocks.length > 0 && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
                    <MarketBreadth stocks={stocks} />
                </motion.div>
            )}

            {/* Tabs */}
            <div className="flex gap-1 bg-white/4 p-1 rounded-2xl mb-4 overflow-x-auto">
                {TABS.map(({ key, label, icon: Icon }) => (
                    <button
                        key={key}
                        onClick={() => { setActiveTab(key); setSectorFilter('All'); }}
                        className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex-1 justify-center ${activeTab === key ? 'bg-[#111827] text-white shadow-sm' : 'text-gray-500 hover:text-gray-200'}`}
                    >
                        <Icon size={14} />
                        {label}
                        {activeTab === key && stocks.length > 0 && (
                            <span className="bg-emerald-500/20 text-emerald-400 text-xs rounded-full px-1.5 py-0.5 leading-none ml-1">
                                {stocks.length}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Search + Sector filter */}
            <div className="flex gap-3 mb-4 flex-wrap">
                <div className="relative flex-1 min-w-48">
                    <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/8 rounded-xl text-sm text-white placeholder-gray-600 transition-colors"
                        placeholder={`Search ${TABS.find(t => t.key === activeTab)?.label}...`}
                    />
                </div>
                {sectors.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1 items-center">
                        <Filter size={13} className="text-gray-600 flex-shrink-0" />
                        {sectors.map(sec => (
                            <SectorPill key={sec} sector={sec} active={sectorFilter === sec} onClick={() => setSectorFilter(sec)} />
                        ))}
                    </div>
                )}
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="glass rounded-xl px-4 py-3 text-center">
                    <p className="text-xs text-gray-500 mb-1">Instruments</p>
                    <p className="text-lg font-black text-white">{filtered.length}</p>
                </div>
                <div className="glass rounded-xl px-4 py-3 text-center">
                    <p className="text-xs text-gray-500 mb-1">Advancing</p>
                    <p className="text-lg font-black text-emerald-400">{advances}</p>
                </div>
                <div className="glass rounded-xl px-4 py-3 text-center">
                    <p className="text-xs text-gray-500 mb-1">Declining</p>
                    <p className="text-lg font-black text-red-400">{declines}</p>
                </div>
            </div>

            {/* Table */}
            <div className="glass rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/6 bg-white/2">
                                {colHeader('symbol', 'Instrument')}
                                {colHeader('currentPrice', 'LTP')}
                                {colHeader('change', 'Change')}
                                {colHeader('changePercent', '% Change')}
                                <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider hidden md:table-cell">Volume</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Trend</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider hidden lg:table-cell">{extraColLabel()}</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider hidden xl:table-cell">{extraColLabel2()}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && stocks.length === 0 ? (
                                Array.from({ length: 8 }).map((_, i) => (
                                    <tr key={i} className="border-b border-white/4">
                                        {Array.from({ length: 6 }).map((_, j) => (
                                            <td key={j} className="px-4 py-3.5">
                                                <div className="h-4 bg-white/6 rounded animate-pulse" style={{ width: j === 0 ? '140px' : '80px', marginLeft: j > 0 ? 'auto' : '0' }} />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-16 text-gray-500">
                                        {search ? `No results for "${search}"` : 'No instruments found'}
                                    </td>
                                </tr>
                            ) : (
                                filtered.map(s => (
                                    <StockRow
                                        key={s.symbol}
                                        s={s}
                                        flash={flashMap[s.symbol]}
                                        sparkPrices={priceHistory[s.symbol]}
                                        onClick={() => navigate(`/markets/${s.rawSymbol || s.symbol}`)}
                                    />
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            <p className="text-center text-xs text-gray-700 mt-4 font-semibold tracking-wide">
                Live Market Data from NSE/BSE via Yahoo Finance · Data may be delayed by 5-15 mins during trading hours
            </p>
        </div>
    );
};

export default Markets;
