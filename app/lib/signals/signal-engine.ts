/**
 * Buy/Sell signal engine.
 * Combines technical indicators (RSI, MACD, SMA, Bollinger) with fundamental
 * snapshot (P/E vs sector, EPS growth, debt) into a weighted vote.
 *
 * Output: BUY / SELL / HOLD with confidence (0-1) and full reasoning array.
 */

import { rsi, macd, sma, bollingerBands } from '../math/indicators';
import { Fundamentals } from '../data/mock-fundamentals';

export type SignalAction = 'BUY' | 'SELL' | 'HOLD';

export type SignalRow = {
  indicator: string;
  value: string;            // formatted display value
  signal: SignalAction;
  weight: number;
  reason: string;
};

export type SignalReport = {
  symbol: string;
  spot: number;
  action: SignalAction;
  confidence: number;       // 0-1
  totalScore: number;
  maxScore: number;
  signals: SignalRow[];
  generatedAt: string;
};

/**
 * Generate a synthetic OHLC history for a stock given current spot.
 * For spec demo. Production would fetch real data from Yahoo Finance / NSE bhavcopy.
 */
export function syntheticHistory(spot: number, days: number = 100, seed: number = 1): number[] {
  const rand = (n: number) => ((n * 9301 + 49297) % 233280) / 233280;
  const closes: number[] = [];
  // Generate a price walk that ends at `spot`
  let p = spot * 0.85;  // start ~15% below
  const drift = (spot - p) / days;
  for (let i = 0; i < days; i++) {
    const noise = (rand(seed * (i + 1)) - 0.5) * spot * 0.025;
    p = p + drift + noise;
    closes.push(Math.max(spot * 0.5, p));
  }
  // Force last close = spot
  closes[closes.length - 1] = spot;
  return closes;
}

/** Weighted aggregation. */
export function generateSignal(
  symbol: string,
  spot: number,
  fundamentals: Fundamentals,
  closes?: number[]
): SignalReport {
  const history = closes ?? syntheticHistory(spot, 100, hashString(symbol));
  const rows: SignalRow[] = [];

  // ────────── TECHNICAL ──────────

  // RSI(14)
  const rsiVals = rsi(history, 14);
  const rsiNow = rsiVals[rsiVals.length - 1];
  if (!isNaN(rsiNow)) {
    if (rsiNow < 30) {
      rows.push({ indicator: 'RSI(14)', value: rsiNow.toFixed(1), signal: 'BUY', weight: 1.0,
        reason: 'Oversold — RSI below 30 threshold' });
    } else if (rsiNow > 70) {
      rows.push({ indicator: 'RSI(14)', value: rsiNow.toFixed(1), signal: 'SELL', weight: 1.0,
        reason: 'Overbought — RSI above 70 threshold' });
    } else {
      rows.push({ indicator: 'RSI(14)', value: rsiNow.toFixed(1), signal: 'HOLD', weight: 1.0,
        reason: 'Neutral momentum (30–70 range)' });
    }
  }

  // MACD
  const macdR = macd(history);
  const macdNow = macdR.macdLine[macdR.macdLine.length - 1];
  const sigNow = macdR.signalLine[macdR.signalLine.length - 1];
  if (!isNaN(macdNow) && !isNaN(sigNow)) {
    const histogram = macdNow - sigNow;
    if (histogram > 0 && macdR.histogram[macdR.histogram.length - 2] < 0) {
      rows.push({ indicator: 'MACD', value: `+${histogram.toFixed(2)}`, signal: 'BUY', weight: 1.5,
        reason: 'Bullish crossover — MACD line just crossed above signal' });
    } else if (histogram > 0) {
      rows.push({ indicator: 'MACD', value: `+${histogram.toFixed(2)}`, signal: 'BUY', weight: 1.0,
        reason: 'MACD above signal — bullish momentum' });
    } else if (histogram < 0 && macdR.histogram[macdR.histogram.length - 2] > 0) {
      rows.push({ indicator: 'MACD', value: histogram.toFixed(2), signal: 'SELL', weight: 1.5,
        reason: 'Bearish crossover — MACD line just crossed below signal' });
    } else {
      rows.push({ indicator: 'MACD', value: histogram.toFixed(2), signal: 'SELL', weight: 1.0,
        reason: 'MACD below signal — bearish momentum' });
    }
  }

  // SMA-50 trend
  const sma50 = sma(history, 50);
  const sma50Now = sma50[sma50.length - 1];
  if (!isNaN(sma50Now)) {
    const distancePct = ((spot - sma50Now) / sma50Now) * 100;
    if (spot > sma50Now) {
      rows.push({ indicator: 'SMA-50', value: `₹${formatNum(sma50Now)}`, signal: 'BUY', weight: 2.0,
        reason: `Spot ${distancePct.toFixed(1)}% above 50-day SMA — confirmed uptrend` });
    } else {
      rows.push({ indicator: 'SMA-50', value: `₹${formatNum(sma50Now)}`, signal: 'SELL', weight: 2.0,
        reason: `Spot ${Math.abs(distancePct).toFixed(1)}% below 50-day SMA — downtrend` });
    }
  }

  // Bollinger Bands
  const bb = bollingerBands(history, 20, 2);
  const bbUpper = bb.upper[bb.upper.length - 1];
  const bbLower = bb.lower[bb.lower.length - 1];
  if (!isNaN(bbUpper) && !isNaN(bbLower)) {
    if (spot < bbLower) {
      rows.push({ indicator: 'Bollinger', value: 'Below lower', signal: 'BUY', weight: 1.0,
        reason: 'Touched lower band — potential bounce' });
    } else if (spot > bbUpper) {
      rows.push({ indicator: 'Bollinger', value: 'Above upper', signal: 'SELL', weight: 1.0,
        reason: 'Touched upper band — potential pullback' });
    } else {
      const center = (bbUpper + bbLower) / 2;
      rows.push({ indicator: 'Bollinger', value: spot < center ? 'Below mid' : 'Above mid',
        signal: spot < center ? 'BUY' : 'HOLD', weight: 0.5,
        reason: spot < center ? 'In lower half of bands' : 'In upper half of bands' });
    }
  }

  // ────────── FUNDAMENTAL ──────────

  // P/E vs sector
  const peRatio = fundamentals.pe / fundamentals.sector_pe_avg;
  if (peRatio < 0.85) {
    rows.push({ indicator: 'P/E', value: fundamentals.pe.toFixed(1), signal: 'BUY', weight: 1.5,
      reason: `P/E ${fundamentals.pe.toFixed(1)} vs sector ${fundamentals.sector_pe_avg.toFixed(1)} — undervalued` });
  } else if (peRatio > 1.20) {
    rows.push({ indicator: 'P/E', value: fundamentals.pe.toFixed(1), signal: 'SELL', weight: 1.5,
      reason: `P/E ${fundamentals.pe.toFixed(1)} vs sector ${fundamentals.sector_pe_avg.toFixed(1)} — overvalued` });
  } else {
    rows.push({ indicator: 'P/E', value: fundamentals.pe.toFixed(1), signal: 'HOLD', weight: 1.5,
      reason: `P/E ${fundamentals.pe.toFixed(1)} in line with sector ${fundamentals.sector_pe_avg.toFixed(1)}` });
  }

  // EPS growth
  if (fundamentals.eps_growth_yoy > 0.10) {
    rows.push({ indicator: 'EPS growth', value: `+${(fundamentals.eps_growth_yoy * 100).toFixed(0)}% YoY`,
      signal: 'BUY', weight: 1.0, reason: 'Strong earnings growth above 10% YoY' });
  } else if (fundamentals.eps_growth_yoy < 0) {
    rows.push({ indicator: 'EPS growth', value: `${(fundamentals.eps_growth_yoy * 100).toFixed(0)}% YoY`,
      signal: 'SELL', weight: 1.0, reason: 'Earnings declining year-over-year' });
  } else {
    rows.push({ indicator: 'EPS growth', value: `+${(fundamentals.eps_growth_yoy * 100).toFixed(0)}% YoY`,
      signal: 'HOLD', weight: 1.0, reason: 'Modest earnings growth' });
  }

  // ────────── AGGREGATE ──────────

  const totalScore = rows.reduce((sum, r) => {
    const dir = r.signal === 'BUY' ? 1 : r.signal === 'SELL' ? -1 : 0;
    return sum + dir * r.weight;
  }, 0);
  const maxScore = rows.reduce((sum, r) => sum + r.weight, 0);
  const confidence = maxScore > 0 ? Math.abs(totalScore) / maxScore : 0;

  let action: SignalAction;
  if (totalScore > maxScore * 0.30) action = 'BUY';
  else if (totalScore < -maxScore * 0.30) action = 'SELL';
  else action = 'HOLD';

  return {
    symbol,
    spot,
    action,
    confidence: Math.round(confidence * 100) / 100,
    totalScore: Math.round(totalScore * 10) / 10,
    maxScore: Math.round(maxScore * 10) / 10,
    signals: rows,
    generatedAt: new Date().toISOString(),
  };
}

function formatNum(n: number): string {
  return n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h) || 1;
}
