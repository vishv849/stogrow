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
    if (!prices || prices.length < 2) return <span className="text-gray-400 font-mono text-xs">—</span>;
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
            <polyline points={pts} fill="none" stroke={isUp ? '#00d09c' : '#ef4444'} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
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
                    <div key={idx.symbol} className="glass rounded-xl px-4 py-3 flex items-center justify-between gap-3 shadow-sm hover:shadow-md transition-shadow">
                        <div>
                            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-0.5">{idx.label}</p>
                            <p className="text-base font-black text-gray-900 font-mono">₹{idx.currentPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                        </div>
                        <div className="text-right">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${isUp ? 'bg-primary/10 text-primary' : 'bg-red-500/10 text-red-500'}`}>
                                {isUp ? '+' : ''}{idx.changePercent?.toFixed(2)}%
                            </span>
                            <div className="flex justify-end mt-1">
                                {isUp ? <TrendingUp size={12} className="text-primary" /> : <TrendingDown size={12} className="text-red-500" />}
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
        <div className="glass rounded-2xl px-5 py-4 flex items-center gap-6 flex-wrap shadow-sm mb-4 border-gray-200">
            <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Market Breadth</span>
            </div>
            <div className="flex items-center gap-3 flex-1 min-w-48">
                <span className="text-sm font-bold text-primary">▲ {advances}</span>
                <div className="flex-1 h-2 bg-red-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-sm font-bold text-red-500">▼ {declines}</span>
            </div>
            <div className="text-xs text-gray-500">Unchanged: <span className="text-gray-700 font-semibold">{unchanged}</span></div>
            <div className="text-xs text-gray-500">Advances: <span className="text-primary font-semibold">{pct.toFixed(0)}%</span></div>
        </div>
    );
};

const SectorPill = ({ sector, active, onClick }) => (
    <button
        onClick={onClick}
        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap border ${active ? 'bg-primary/10 text-primary border-primary/30' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50 hover:text-gray-700'}`}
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
            className={`market-row cursor-pointer border-b border-gray-100 bg-white hover:bg-gray-50 transition-colors ${flashCls}`}
        >
            <td className="px-4 py-3.5">
                <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black ${isUp ? 'bg-primary/10 text-primary' : 'bg-red-50 text-red-500'}`}>
                        {s.symbol.slice(0, 2)}
                    </div>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <p className="font-bold text-gray-900 text-sm font-mono">{s.symbol}</p>
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter ${s.exchange?.includes('NSI') || s.exchange?.includes('NSE') ? 'bg-blue-50 text-blue-500 border border-blue-200' : 'bg-orange-50 text-orange-500 border border-orange-200'}`}>
                                {s.exchange?.includes('NSI') || s.exchange?.includes('NSE') ? 'NSE' : 'BSE'}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 truncate max-w-[140px]">{s.name}</p>
                    </div>
                </div>
            </td>
            <td className="px-4 py-3.5 text-right">
                <p className="text-sm font-black text-gray-900 font-mono">₹{fmt(s.currentPrice)}</p>
            </td>
            <td className="px-4 py-3.5 text-right">
                <p className={`text-sm font-bold font-mono ${isUp ? 'text-primary' : 'text-red-500'}`}>
                    {isUp ? '+' : ''}{fmt(s.change)}
                </p>
            </td>
            <td className="px-4 py-3.5 text-right">
                <span className={isUp ? 'stat-up' : 'stat-down'}>
                    {isUp ? '+' : ''}{fmt(s.changePercent)}%
                </span>
            </td>
            <td className="px-4 py-3.5 text-right text-xs text-gray-500 font-mono hidden md:table-cell">{fmtVol(s.volume)}</td>
            <td className="px-4 py-3.5 text-right hidden lg:table-cell">
                <div className="flex justify-end pr-2">
                    <MiniSparkline prices={sparkPrices} isUp={isUp} />
                </div>
            </td>
            <td className="px-4 py-3.5 text-right text-xs text-gray-500 hidden lg:table-cell">
                {s.type === 'bond' && s.couponRate ? (
                    <span className="text-blue-500 font-semibold">{s.couponRate}% p.a.</span>
                ) : s.openInterest ? (
                    <span className="text-purple-500 font-mono">{fmtVol(s.openInterest)}</span>
                ) : s.marketCap ? (
                    <span className="text-gray-600 font-mono">₹{(s.marketCap / 1e12).toFixed(1)}T</span>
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
    const [priceHistory, setPriceHistory] = useState({});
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
        }, 200);

        return () => clearTimeout(timer);
    }, [search, fetchStocks]);

    useEffect(() => {
        fetchStocks(true, search);
        const interval = setInterval(() => fetchStocks(true, search), 3000);
        return () => clearInterval(interval);
    }, [fetchStocks, search]);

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
            className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 transition-colors select-none"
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
            <LiveIndexBar />

            <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <h1 className="text-3xl font-black text-gray-900">Markets</h1>
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-primary/10 border border-primary/20 rounded-full">
                            <Zap size={10} className="text-primary" />
                            <span className="text-xs text-primary font-bold">LIVE</span>
                        </span>
                    </div>
                    <p className="text-gray-500 text-sm">Live prices across all asset classes · Auto-refreshes every 2.5s</p>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                        {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString('en-IN')}` : 'Connecting...'}
                    </span>
                    <button onClick={() => fetchStocks()} className="p-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg transition-colors shadow-sm">
                        <RefreshCw size={13} className="text-gray-500" />
                    </button>
                </div>
            </div>

            {stocks.length > 0 && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
                    <MarketBreadth stocks={stocks} />
                </motion.div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
                {TABS.map(({ key, label, icon: Icon }) => (
                    <button
                        key={key}
                        onClick={() => { setActiveTab(key); setSectorFilter('All'); }}
                        className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap shadow-sm border ${activeTab === key ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                    >
                        <Icon size={16} />
                        {label}
                        {activeTab === key && stocks.length > 0 && (
                            <span className="bg-white/20 text-white text-xs rounded-full px-2 py-0.5 leading-none ml-1">
                                {stocks.length}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Search + Sector filter */}
            <div className="flex gap-3 mb-6 flex-wrap">
                <div className="relative flex-1 min-w-48">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 shadow-sm rounded-xl text-sm text-gray-900 placeholder-gray-400 transition-colors focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                        placeholder={`Search ${TABS.find(t => t.key === activeTab)?.label}...`}
                    />
                </div>
                {sectors.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1 items-center">
                        <Filter size={16} className="text-gray-400 flex-shrink-0" />
                        {sectors.map(sec => (
                            <SectorPill key={sec} sector={sec} active={sectorFilter === sec} onClick={() => setSectorFilter(sec)} />
                        ))}
                    </div>
                )}
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="glass rounded-xl px-4 py-3 text-center border border-gray-100 shadow-sm bg-white">
                    <p className="text-xs text-gray-500 mb-1">Instruments</p>
                    <p className="text-lg font-black text-gray-900">{filtered.length}</p>
                </div>
                <div className="glass rounded-xl px-4 py-3 text-center border border-gray-100 shadow-sm bg-white">
                    <p className="text-xs text-gray-500 mb-1">Advancing</p>
                    <p className="text-lg font-black text-primary">{advances}</p>
                </div>
                <div className="glass rounded-xl px-4 py-3 text-center border border-gray-100 shadow-sm bg-white">
                    <p className="text-xs text-gray-500 mb-1">Declining</p>
                    <p className="text-lg font-black text-red-500">{declines}</p>
                </div>
            </div>

            {/* Table */}
            <div className="glass rounded-2xl overflow-hidden border border-gray-200 shadow-sm bg-white">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-200 bg-gray-50">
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
                                    <tr key={i} className="border-b border-gray-100">
                                        {Array.from({ length: 6 }).map((_, j) => (
                                            <td key={j} className="px-4 py-4">
                                                <div className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: j === 0 ? '140px' : '80px', marginLeft: j > 0 ? 'auto' : '0' }} />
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
            <p className="text-center text-xs text-gray-400 mt-6 font-semibold tracking-wide pb-10">
                Live Market Data from NSE/BSE via Yahoo Finance · Data may be delayed by 5-15 mins during trading hours
            </p>
        </div>
    );
};

export default Markets;
