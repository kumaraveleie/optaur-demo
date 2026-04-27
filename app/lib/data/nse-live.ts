/**
 * NSE live option chain fetcher with multi-tier fallback.
 *
 * Tier 1 — NSE direct: scrape https://www.nseindia.com/api/option-chain-*
 *         Real exchange data, 15-min delayed by NSE rules.
 *         Requires session cookie warmup; rate-limited by IP.
 *
 * Tier 2 — Yahoo Finance: live spot price for the underlying
 *         + Black-Scholes computed chain. Real spot, computed premia.
 *
 * Tier 3 — Pure synthetic demo (always works).
 *
 * The route should call fetchLiveOptionChain() and the response carries a
 * `source` field so the UI can render LIVE / DELAYED / DEMO badges.
 */

import { bsPrice } from '../math/black-scholes';
import { greeks } from '../math/greeks';
import {
  buildOptionChain,
  SYMBOLS,
  OptionChain,
  ChainStrike,
} from './nse-fetcher';

// ---------------------------------------------------------------------------
// Tier 1 — NSE direct
// ---------------------------------------------------------------------------

const NSE_HEADERS: Record<string, string> = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
  'Accept-Language': 'en-US,en;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br',
  Referer: 'https://www.nseindia.com/option-chain',
  Connection: 'keep-alive',
};

const INDEX_SYMBOLS = new Set(['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY']);

// Module-level cookie cache (per Lambda warm container).
let cookieCache: { value: string; expires: number } | null = null;

async function getNseCookies(): Promise<string> {
  const now = Date.now();
  if (cookieCache && cookieCache.expires > now) return cookieCache.value;

  const res = await fetch('https://www.nseindia.com/option-chain', {
    headers: NSE_HEADERS,
    // @ts-ignore - undici fetch supports this in Node runtime
    redirect: 'follow',
  });

  // Node 20+ exposes getSetCookie(); fall back to comma-split.
  const headers: any = res.headers;
  const setCookies: string[] =
    typeof headers.getSetCookie === 'function'
      ? headers.getSetCookie()
      : (res.headers.get('set-cookie') ?? '').split(/,(?=[^ ])/);

  if (!setCookies.length) throw new Error('NSE: no cookies returned');

  const cookies = setCookies.map((c) => c.split(';')[0].trim()).join('; ');
  cookieCache = { value: cookies, expires: now + 5 * 60 * 1000 }; // 5-min TTL
  return cookies;
}

type NseLeg = {
  openInterest?: number;
  changeinOpenInterest?: number;
  totalTradedVolume?: number;
  impliedVolatility?: number;
  lastPrice?: number;
  bidprice?: number;
  askPrice?: number;
};

type NseRow = {
  strikePrice: number;
  expiryDate: string;
  CE?: NseLeg;
  PE?: NseLeg;
};

type NseResponse = {
  records?: {
    expiryDates?: string[];
    data?: NseRow[];
    underlyingValue?: number;
  };
  filtered?: { data?: NseRow[] };
};

async function fetchNseRaw(symbol: string): Promise<NseResponse> {
  const cookies = await getNseCookies();
  const isIndex = INDEX_SYMBOLS.has(symbol);
  const endpoint = isIndex
    ? `https://www.nseindia.com/api/option-chain-indices?symbol=${encodeURIComponent(symbol)}`
    : `https://www.nseindia.com/api/option-chain-equities?symbol=${encodeURIComponent(symbol)}`;

  const res = await fetch(endpoint, {
    headers: { ...NSE_HEADERS, Cookie: cookies },
  });

  if (!res.ok) {
    // Invalidate cookies on auth-style failures.
    if (res.status === 401 || res.status === 403) cookieCache = null;
    throw new Error(`NSE ${res.status}`);
  }

  return (await res.json()) as NseResponse;
}

/** Map NSE's response into our OptionChain shape. */
function normalizeNse(
  symbol: string,
  data: NseResponse,
  daysToExpiry: number
): OptionChain {
  const meta = SYMBOLS[symbol];
  const allRows = data.records?.data ?? [];
  const expiries = data.records?.expiryDates ?? [];
  if (!expiries.length) throw new Error('NSE: no expiry dates');

  // Pick expiry closest to requested daysToExpiry.
  const today = new Date();
  const targetMs = today.getTime() + daysToExpiry * 86400000;
  let bestExpiry = expiries[0];
  let bestDelta = Number.POSITIVE_INFINITY;
  for (const e of expiries) {
    const d = parseNseDate(e);
    if (!d) continue;
    const delta = Math.abs(d.getTime() - targetMs);
    if (delta < bestDelta) {
      bestDelta = delta;
      bestExpiry = e;
    }
  }
  const expiryDateObj = parseNseDate(bestExpiry);
  const actualDays = expiryDateObj
    ? Math.max(1, Math.round((expiryDateObj.getTime() - today.getTime()) / 86400000))
    : daysToExpiry;

  const rows = allRows.filter((r) => r.expiryDate === bestExpiry);
  const spot = data.records?.underlyingValue ?? meta?.spot ?? 0;

  // Compute Greeks ourselves (NSE doesn't expose them).
  const T = Math.max(0.001, actualDays / 365);
  const r = 0.07;

  let totalCallOI = 0;
  let totalPutOI = 0;
  const strikes: ChainStrike[] = rows
    .sort((a, b) => a.strikePrice - b.strikePrice)
    .map((row) => {
      const K = row.strikePrice;
      const ce = row.CE ?? {};
      const pe = row.PE ?? {};
      const ceIv = (ce.impliedVolatility && ce.impliedVolatility > 0 ? ce.impliedVolatility : (meta?.iv ?? 0.15) * 100) / 100;
      const peIv = (pe.impliedVolatility && pe.impliedVolatility > 0 ? pe.impliedVolatility : (meta?.iv ?? 0.15) * 100) / 100;
      const callG = greeks({ type: 'call', S: spot, K, T, r, sigma: ceIv });
      const putG = greeks({ type: 'put', S: spot, K, T, r, sigma: peIv });

      const callOI = ce.openInterest ?? 0;
      const putOI = pe.openInterest ?? 0;
      totalCallOI += callOI;
      totalPutOI += putOI;

      return {
        strike: K,
        call: {
          ltp: round(ce.lastPrice ?? 0, 2),
          bid: round(ce.bidprice ?? 0, 2),
          ask: round(ce.askPrice ?? 0, 2),
          volume: ce.totalTradedVolume ?? 0,
          oi: callOI,
          iv: round(ceIv * 100, 2),
          delta: round(callG.delta, 4),
          gamma: round(callG.gamma, 6),
          theta: round(callG.theta, 4),
          vega: round(callG.vega, 4),
        },
        put: {
          ltp: round(pe.lastPrice ?? 0, 2),
          bid: round(pe.bidprice ?? 0, 2),
          ask: round(pe.askPrice ?? 0, 2),
          volume: pe.totalTradedVolume ?? 0,
          oi: putOI,
          iv: round(peIv * 100, 2),
          delta: round(putG.delta, 4),
          gamma: round(putG.gamma, 6),
          theta: round(putG.theta, 4),
          vega: round(putG.vega, 4),
        },
      };
    });

  return {
    symbol,
    name: meta?.name ?? symbol,
    spot: round(spot, 2),
    expiry: bestExpiry,
    daysToExpiry: actualDays,
    timestamp: new Date().toISOString(),
    delayedMinutes: 15,
    source: 'NSE_LIVE',
    strikes,
    totals: {
      callOI: totalCallOI,
      putOI: totalPutOI,
      pcr: round(totalPutOI / Math.max(1, totalCallOI), 3),
    },
  };
}

function parseNseDate(s: string): Date | null {
  // NSE format: "08-May-2026"
  const m = s.match(/^(\d{2})-([A-Za-z]{3})-(\d{4})$/);
  if (!m) return null;
  const months: Record<string, number> = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
  };
  const mo = months[m[2]];
  if (mo === undefined) return null;
  return new Date(Number(m[3]), mo, Number(m[1]));
}

// ---------------------------------------------------------------------------
// Tier 2 — Yahoo Finance live spot
// ---------------------------------------------------------------------------

const YAHOO_MAP: Record<string, string> = {
  NIFTY: '^NSEI',
  BANKNIFTY: '^NSEBANK',
  FINNIFTY: 'NIFTY_FIN_SERVICE.NS',
  RELIANCE: 'RELIANCE.NS',
  TCS: 'TCS.NS',
  HDFCBANK: 'HDFCBANK.NS',
  INFY: 'INFY.NS',
};

async function fetchYahooSpot(symbol: string): Promise<number | null> {
  const ticker = YAHOO_MAP[symbol];
  if (!ticker) return null;
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1d&range=1d`,
      { headers: { 'User-Agent': NSE_HEADERS['User-Agent'] } }
    );
    if (!res.ok) return null;
    const data: any = await res.json();
    const price = data?.chart?.result?.[0]?.meta?.regularMarketPrice;
    return typeof price === 'number' ? price : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Public API — multi-tier fallback
// ---------------------------------------------------------------------------

export async function fetchLiveOptionChain(
  symbol: string,
  daysToExpiry: number = 14
): Promise<OptionChain> {
  const sym = symbol.toUpperCase();

  // Tier 1: NSE direct
  try {
    const raw = await fetchNseRaw(sym);
    const chain = normalizeNse(sym, raw, daysToExpiry);
    if (chain.strikes.length > 0) return chain;
  } catch (e) {
    // log and fall through
    console.warn(`[nse-live] NSE fetch failed for ${sym}:`, (e as Error).message);
  }

  // Tier 2: Yahoo spot + computed chain
  if (SYMBOLS[sym]) {
    const liveSpot = await fetchYahooSpot(sym);
    if (liveSpot && liveSpot > 0) {
      return buildOptionChain(sym, daysToExpiry, {
        spotOverride: liveSpot,
        source: 'COMPUTED_FROM_LIVE_SPOT',
      });
    }
  }

  // Tier 3: pure synthetic demo
  if (SYMBOLS[sym]) {
    return buildOptionChain(sym, daysToExpiry, { source: 'COMPUTED_DEMO' });
  }

  throw new Error(`Unknown symbol: ${sym}`);
}

function round(n: number, decimals: number): number {
  const m = Math.pow(10, decimals);
  return Math.round(n * m) / m;
}
