/**
 * Technical Indicators — all computed client-side from candle close prices.
 * No external dependencies required.
 */

/** Simple Moving Average */
export function calcMA(closes, period) {
    if (closes.length < period) return null;
    const slice = closes.slice(-period);
    return slice.reduce((a, b) => a + b, 0) / period;
}

/** Exponential Moving Average */
export function calcEMA(closes, period) {
    if (closes.length < period) return null;
    const k = 2 / (period + 1);
    let ema = closes.slice(0, period).reduce((a, b) => a + b, 0) / period;
    for (let i = period; i < closes.length; i++) {
        ema = closes[i] * k + ema * (1 - k);
    }
    return ema;
}

/** RSI — Relative Strength Index (default period 14) */
export function calcRSI(closes, period = 14) {
    if (closes.length < period + 1) return null;
    const changes = [];
    for (let i = 1; i < closes.length; i++) {
        changes.push(closes[i] - closes[i - 1]);
    }
    const relevant = changes.slice(-period);
    const gains = relevant.map(c => (c > 0 ? c : 0));
    const losses = relevant.map(c => (c < 0 ? -c : 0));
    const avgGain = gains.reduce((a, b) => a + b, 0) / period;
    const avgLoss = losses.reduce((a, b) => a + b, 0) / period;
    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return parseFloat((100 - 100 / (1 + rs)).toFixed(2));
}

/** MACD — returns { macd, signal, histogram } */
export function calcMACD(closes) {
    if (closes.length < 26) return null;
    const ema12 = calcEMA(closes, 12);
    const ema26 = calcEMA(closes, 26);
    if (ema12 === null || ema26 === null) return null;
    const macd = ema12 - ema26;

    // Signal line: 9-period EMA of MACD values
    // We need a series of MACD values — approximate with last 9 points
    const macdSeries = [];
    for (let i = closes.length - 9; i < closes.length; i++) {
        if (i < 26) continue;
        const e12 = calcEMA(closes.slice(0, i + 1), 12);
        const e26 = calcEMA(closes.slice(0, i + 1), 26);
        if (e12 !== null && e26 !== null) macdSeries.push(e12 - e26);
    }
    const signal = macdSeries.length >= 3
        ? macdSeries.reduce((a, b) => a + b, 0) / macdSeries.length
        : macd;
    return {
        macd: parseFloat(macd.toFixed(4)),
        signal: parseFloat(signal.toFixed(4)),
        histogram: parseFloat((macd - signal).toFixed(4)),
    };
}

/** Bollinger Bands (period=20, stdMultiplier=2) */
export function calcBollinger(closes, period = 20) {
    if (closes.length < period) return null;
    const slice = closes.slice(-period);
    const mean = slice.reduce((a, b) => a + b, 0) / period;
    const variance = slice.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / period;
    const std = Math.sqrt(variance);
    return {
        upper: parseFloat((mean + 2 * std).toFixed(2)),
        middle: parseFloat(mean.toFixed(2)),
        lower: parseFloat((mean - 2 * std).toFixed(2)),
        bandwidth: parseFloat(((4 * std) / mean * 100).toFixed(2)),
    };
}

/**
 * Generate an overall trading signal from multiple indicators.
 * Returns 'buy' | 'hold' | 'sell' and a confidence score (0–100).
 */
export function generateSignal(price, ma20, ma50, rsi, macdData) {
    let bullish = 0;
    let bearish = 0;
    const reasons = [];

    // MA cross
    if (ma20 !== null && ma50 !== null) {
        if (ma20 > ma50) { bullish++; reasons.push('MA20 > MA50 (Golden Cross)'); }
        else { bearish++; reasons.push('MA20 < MA50 (Death Cross)'); }
    }

    // Price vs MA20
    if (ma20 !== null) {
        if (price > ma20) { bullish++; reasons.push('Price above MA20'); }
        else { bearish++; reasons.push('Price below MA20'); }
    }

    // RSI
    if (rsi !== null) {
        if (rsi < 30) { bullish += 2; reasons.push(`RSI ${rsi} — Oversold (Buy signal)`); }
        else if (rsi > 70) { bearish += 2; reasons.push(`RSI ${rsi} — Overbought (Sell signal)`); }
        else if (rsi > 50) { bullish++; reasons.push(`RSI ${rsi} — Bullish momentum`); }
        else { bearish++; reasons.push(`RSI ${rsi} — Bearish momentum`); }
    }

    // MACD
    if (macdData) {
        if (macdData.macd > macdData.signal) { bullish += 2; reasons.push('MACD above Signal (Bullish)'); }
        else { bearish += 2; reasons.push('MACD below Signal (Bearish)'); }
        if (macdData.histogram > 0) { bullish++; reasons.push('MACD Histogram positive'); }
        else { bearish++; reasons.push('MACD Histogram negative'); }
    }

    const total = bullish + bearish || 1;
    const bullishPct = Math.round((bullish / total) * 100);

    let verdict, color, label;
    if (bullishPct >= 60) { verdict = 'buy'; color = 'green'; label = 'BUY'; }
    else if (bullishPct <= 40) { verdict = 'sell'; color = 'red'; label = 'SELL'; }
    else { verdict = 'hold'; color = 'yellow'; label = 'HOLD'; }

    return { verdict, color, label, confidence: bullishPct, bullish, bearish, reasons };
}
