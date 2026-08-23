import React, { useState, useEffect, useRef, useCallback } from 'react';
import api from '../api';
import { TrendingUp, TrendingDown, Wifi } from 'lucide-react';

const WATCH = [
    { symbol: 'NIFTY 50', label: 'NIFTY 50' },
    { symbol: 'BANK NIFTY', label: 'BANK NIFTY' },
    { symbol: 'RELIANCE', label: 'RELIANCE' },
    { symbol: 'TCS', label: 'TCS' },
    { symbol: 'HDFCBANK', label: 'HDFC BANK' },
    { symbol: 'INFY', label: 'INFOSYS' },
    { symbol: 'ICICIBANK', label: 'ICICI BANK' },
    { symbol: 'AXISBANK', label: 'AXIS BANK' },
    { symbol: 'SBIN', label: 'SBI' },
    { symbol: 'ITC', label: 'ITC' },
    { symbol: 'BHARTIARTL', label: 'AIRTEL' },
    { symbol: 'ZOMATO', label: 'ZOMATO' },
    { symbol: 'TATAMOTORS', label: 'TATA MOTORS' },
    { symbol: 'JIOFIN', label: 'JIO FIN' },
    { symbol: 'GOLDBEES', label: 'GOLD ETF' },
    { symbol: 'NIFTYBEES', label: 'NIFTY ETF' },
    { symbol: 'ADANIPOWER', label: 'ADANI POWER' },
    { symbol: 'SUZLON', label: 'SUZLON' },
    { symbol: 'IRFC', label: 'IRFC' },
    { symbol: 'RVNL', label: 'RVNL' },
];

const MarketTicker = () => {
    const [tickers, setTickers] = useState([]);
    const [paused, setPaused] = useState(false);
    const intervalRef = useRef(null);

    const fetch = useCallback(async () => {
        try {
            const res = await api.get('/api/stocks');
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
        <div className="py-2 px-6 text-xs text-gray-500 flex items-center gap-2">
            <Wifi size={11} className="animate-pulse" /> Connecting to market feed...
        </div>
    );

    const doubled = [...tickers, ...tickers];

    return (
        <div
            className="overflow-hidden py-2 border-b border-gray-200 bg-gray-50 cursor-default shadow-sm"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div
                className="flex gap-0 whitespace-nowrap"
                style={{
                    animation: `ticker-scroll 65s linear infinite`,
                    animationPlayState: paused ? 'paused' : 'running',
                    willChange: 'transform',
                }}
            >
                {doubled.map((t, i) => {
                    const isUp = t.changePercent >= 0;
                    return (
                        <span key={i} className="inline-flex items-center gap-2 px-5 flex-shrink-0">
                            <span className="text-[11px] font-bold text-gray-500 tracking-wide">{t.label}</span>
                            <span className="text-[11px] font-black text-gray-900 font-mono">
                                ₹{t.currentPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                            <span className={`inline-flex items-center gap-0.5 text-[11px] font-bold ${isUp ? 'text-primary' : 'text-red-500'}`}>
                                {isUp ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
                                {isUp ? '+' : ''}{t.changePercent?.toFixed(2)}%
                            </span>
                            <span className="text-gray-300 text-[10px]">│</span>
                        </span>
                    );
                })}
            </div>
        </div>
    );
};

export default MarketTicker;
