/**
 * NSE option chain — synthetic snapshot generator.
 *
 * For production: replace with a real NSE proxy (server-side fetch with proper
 * cookies + User-Agent), or paid feed (Kite Connect / Polygon).
 *
 * For the spec demo: we generate a realistic-looking chain using Black-Scholes
 * pricing around a current spot. This is more reliable than scraping (no NSE
 * cookie dance, no rate limits, no terms-of-service worries) and the math is
 * the same as production once you swap the data source.
 */

import { bsPrice, intrinsicValue } from '../math/black-scholes';
import { greeks } from '../math/greeks';

export type SymbolMeta = {
  symbol: string;
  name: string;
  spot: number;
  iv: number;
  strikeStep: number;
  lotSize: number;
  isIndex: boolean;
};

export const SYMBOLS: Record<string, SymbolMeta> = {
  NIFTY:      { symbol: 'NIFTY',      name: 'Nifty 50',          spot: 22847.5,  iv: 0.142, strikeStep: 50,  lotSize: 50,   isIndex: true },
  BANKNIFTY:  { symbol: 'BANKNIFTY',  name: 'Bank Nifty',        spot: 49180.0,  iv: 0.168, strikeStep: 100, lotSize: 15,   isIndex: true },
  FINNIFTY:   { symbol: 'FINNIFTY',   name: 'Fin Nifty',         spot: 21450.0,  iv: 0.155, strikeStep: 50,  lotSize: 40,   isIndex: true },
  RELIANCE:   { symbol: 'RELIANCE',   name: 'Reliance',          spot: 2456.30,  iv: 0.225, strikeStep: 20,  lotSize: 250,  isIndex: false },
  TCS:        { symbol: 'TCS',        name: 'TCS',               spot: 4120.50,  iv: 0.195, strikeStep: 40,  lotSize: 175,  isIndex: false },
  HDFCBANK:   { symbol: 'HDFCBANK',   name: 'HDFC Bank',         spot: 1685.40,  iv: 0.215, strikeStep: 20,  lotSize: 550,  isIndex: false },
  INFY:       { symbol: 'INFY',       name: 'Infosys',           spot: 1487.20,  iv: 0.205, strikeStep: 20,  lotSize: 400,  isIndex: false },
};

export type ChainStrike = {
  strike: number;
  call: {
    ltp: number;
    bid: number;
    ask: number;
    volume: number;
    oi: number;
    iv: number;
    delta: number;
    gamma: number;
    theta: number;
    vega: number;
  };
  put: {
    ltp: number;
    bid: number;
    ask: number;
    volume: number;
    oi: number;
    iv: number;
    delta: number;
    gamma: number;
    theta: number;
    vega: number;
  };
};

export type OptionChain = {
  symbol: string;
  name: string;
  spot: number;
  expiry: string;
  daysToExpiry: number;
  timestamp: string;
  delayedMinutes: number;
  strikes: ChainStrike[];
  totals: { callOI: number; putOI: number; pcr: number };
};

// Deterministic-ish "random" so re-renders look stable
function pseudoRand(seed: number): number {
  return ((seed * 9301 + 49297) % 233280) / 233280;
}

/** Build an option chain for a symbol at a given expiry. */
export function buildOptionChain(symbolKey: string, daysToExpiry: number = 14): OptionChain {
  const meta = SYMBOLS[symbolKey.toUpperCase()];
  if (!meta) throw new Error(`Unknown symbol: ${symbolKey}`);

  const T = Math.max(0.001, daysToExpiry / 365);
  const r = 0.07;
  const sigma = meta.iv;

  // Generate strikes ±10% around spot
  const strikes: number[] = [];
  const lower = Math.floor((meta.spot * 0.92) / meta.strikeStep) * meta.strikeStep;
  const upper = Math.ceil((meta.spot * 1.08) / meta.strikeStep) * meta.strikeStep;
  for (let s = lower; s <= upper; s += meta.strikeStep) strikes.push(s);

  let totalCallOI = 0;
  let totalPutOI = 0;

  const chainStrikes: ChainStrike[] = strikes.map((K, idx) => {
    // Build call leg
    const callBs = { type: 'call' as const, S: meta.spot, K, T, r, sigma };
    const putBs  = { type: 'put' as const,  S: meta.spot, K, T, r, sigma };
    const callPrice = bsPrice(callBs);
    const putPrice = bsPrice(putBs);
    const callGreeks = greeks(callBs);
    const putGreeks = greeks(putBs);

    // Spread tightens for ATM, widens for far OTM/ITM
    const moneyness = Math.abs(K - meta.spot) / meta.spot;
    const spreadPctCall = 0.005 + moneyness * 0.05;
    const spreadPctPut = 0.005 + moneyness * 0.05;
    const callSpread = Math.max(0.05, callPrice * spreadPctCall);
    const putSpread = Math.max(0.05, putPrice * spreadPctPut);

    // Synthetic volume / OI — peaks near ATM
    const distFromAtm = Math.abs(idx - strikes.length / 2);
    const volBase = Math.exp(-distFromAtm * 0.25);
    const callVol = Math.round(volBase * 80000 * (0.5 + pseudoRand(idx + 17)));
    const putVol = Math.round(volBase * 70000 * (0.5 + pseudoRand(idx + 31)));
    const callOI = Math.round(volBase * 350000 * (0.7 + pseudoRand(idx + 53)));
    const putOI = Math.round(volBase * 320000 * (0.7 + pseudoRand(idx + 71)));

    totalCallOI += callOI;
    totalPutOI += putOI;

    return {
      strike: K,
      call: {
        ltp: round(Math.max(0.05, callPrice), 2),
        bid: round(Math.max(0.05, callPrice - callSpread / 2), 2),
        ask: round(Math.max(0.05, callPrice + callSpread / 2), 2),
        volume: callVol,
        oi: callOI,
        iv: round(meta.iv * (1 + (pseudoRand(idx + 7) - 0.5) * 0.04) * 100, 2),
        delta: round(callGreeks.delta, 4),
        gamma: round(callGreeks.gamma, 6),
        theta: round(callGreeks.theta, 4),
        vega: round(callGreeks.vega, 4),
      },
      put: {
        ltp: round(Math.max(0.05, putPrice), 2),
        bid: round(Math.max(0.05, putPrice - putSpread / 2), 2),
        ask: round(Math.max(0.05, putPrice + putSpread / 2), 2),
        volume: putVol,
        oi: putOI,
        iv: round(meta.iv * (1 + (pseudoRand(idx + 11) - 0.5) * 0.04) * 100, 2),
        delta: round(putGreeks.delta, 4),
        gamma: round(putGreeks.gamma, 6),
        theta: round(putGreeks.theta, 4),
        vega: round(putGreeks.vega, 4),
      },
    };
  });

  // Build expiry date (next Thursday + offset days)
  const today = new Date();
  const expiry = new Date(today.getTime() + daysToExpiry * 86400000);
  const expiryStr = expiry.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return {
    symbol: meta.symbol,
    name: meta.name,
    spot: meta.spot,
    expiry: expiryStr,
    daysToExpiry,
    timestamp: new Date().toISOString(),
    delayedMinutes: 15,
    strikes: chainStrikes,
    totals: {
      callOI: totalCallOI,
      putOI: totalPutOI,
      pcr: round(totalPutOI / Math.max(1, totalCallOI), 3),
    },
  };
}

function round(n: number, decimals: number): number {
  const m = Math.pow(10, decimals);
  return Math.round(n * m) / m;
}
