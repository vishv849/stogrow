import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { TrendingUp, TrendingDown, Wifi } from 'lucide-react';

const WATCH = [
    { symbol: 'NIFTY25MARFUT', label: 'NIFTY 50' },
    { symbol: 'BANKNIFTY25MARFUT', label: 'BANK NIFTY' },
    { symbol: 'GOLDBEES', label: 'GOLD ETF' },
    { symbol: 'NIFTYBEES', label: 'NIFTY BEES' },
    { symbol: 'RELIANCE', label: 'RELIANCE' },
    { symbol: 'TCS', label: 'TCS' },
    { symbol: 'HDFCBANK', label: 'HDFC BANK' },
    { symbol: 'INFY', label: 'INFOSYS' },
    { symbol: 'ICICIBANK', label: 'ICICI BANK' },
    { symbol: 'AXISBANK', label: 'AXIS BANK' },
];

const MarketTicker = () => {
    const [tickers, setTickers] = useState([]);
    const [paused, setPaused] = useState(false);
    const intervalRef = useRef(null);

    const fetch = useCallback(async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/stocks`);
            const filtered = res.data
                .filter(s => WATCH.some(w => w.symbol === s.symbol))
                .map(s => ({ ...s, label: WATCH.find(w => w.symbol === s.symbol)?.label }));
            setTickers(filtered);
        } catch { }
    }, []);

    useEffect(() => {
        fetch();
        intervalRef.current = setInterval(fetch, 3000);
        return () => clearInterval(intervalRef.current);
    }, [fetch]);

    if (tickers.length === 0) return (
        <div className="py-2 px-6 text-xs text-gray-700 flex items-center gap-2">
            <Wifi size={11} className="animate-pulse" /> Connecting to market feed...
        </div>
    );

    const doubled = [...tickers, ...tickers];

    return (
        <div
            className="overflow-hidden py-2 border-t border-white/4 bg-black/20 cursor-default"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div
                className="flex gap-0 whitespace-nowrap"
                style={{
                    animation: `ticker-scroll 55s linear infinite`,
                    animationPlayState: paused ? 'paused' : 'running',
                    willChange: 'transform',
                }}
            >
                {doubled.map((t, i) => {
                    const isUp = t.changePercent >= 0;
                    return (
                        <span key={i} className="inline-flex items-center gap-2 px-5 flex-shrink-0">
                            <span className="text-[11px] font-bold text-gray-400 tracking-wide">{t.label}</span>
                            <span className="text-[11px] font-black text-white font-mono">
                                ₹{t.currentPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                            <span className={`inline-flex items-center gap-0.5 text-[11px] font-bold ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                                {isUp ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
                                {isUp ? '+' : ''}{t.changePercent?.toFixed(2)}%
                            </span>
                            <span className="text-gray-800 text-[10px]">│</span>
                        </span>
                    );
                })}
            </div>
        </div>
    );
};

export default MarketTicker;
