'use client';

import { useEffect, useState, useCallback } from 'react';
import { useTheme } from './theme';
import { SYMBOLS, OptionChain, ChainSource } from '@/app/lib/data/nse-fetcher';

const FONT_MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

export function OptionChainTable() {
  const { t } = useTheme();
  const [symbol, setSymbol] = useState('NIFTY');
  const [days, setDays] = useState(14);
  const [chain, setChain] = useState<OptionChain | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/option-chain/${symbol}?days=${days}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as OptionChain;
      setChain(data);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load chain');
    } finally {
      setLoading(false);
    }
  }, [symbol, days]);

  useEffect(() => { load(); }, [load, refreshTick]);

  return (
    <main style={{ background: t.bg, color: t.text, minHeight: '100vh' }}>
      <section style={{ padding: '64px clamp(20px, 5vw, 64px) 80px' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto' }}>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 24, marginBottom: 32 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={eyebrow(t)}>OPTION CHAIN</span>
                {chain && <SourceBadge source={chain.source} t={t} />}
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 700, letterSpacing: '-0.035em', margin: 0, color: t.text }}>
                  {chain?.symbol ?? symbol}
                </h1>
                {chain && (
                  <span style={{ fontSize: 28, fontWeight: 600, color: t.text2, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', fontFamily: FONT_MONO }}>
                    ₹{chain.spot.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 13, color: t.text3, marginTop: 8, fontFamily: FONT_MONO }}>
                {chain ? `EXPIRY ${chain.expiry.toUpperCase()} · ${chain.daysToExpiry}D` : 'LOADING…'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              <Picker label="Symbol" value={symbol} onChange={setSymbol} options={Object.keys(SYMBOLS).map(k => ({ value: k, label: k }))} t={t} />
              <Picker label="Expiry" value={String(days)} onChange={(v: string) => setDays(Number(v))} options={[7, 14, 21, 30].map(n => ({ value: String(n), label: `${n} days` }))} t={t} />
              <button
                onClick={() => setRefreshTick(x => x + 1)}
                disabled={loading}
                style={{
                  padding: '10px 16px', fontSize: 12, fontFamily: FONT_MONO,
                  background: t.surface, border: `1px solid ${t.border}`, borderRadius: 8,
                  color: t.text, cursor: loading ? 'wait' : 'pointer', letterSpacing: '0.04em',
                  opacity: loading ? 0.5 : 1,
                }}
              >
                {loading ? 'REFRESHING…' : '↻ REFRESH'}
              </button>
            </div>
          </div>

          {error && (
            <div style={{ padding: 14, marginBottom: 20, border: `1px solid ${t.bearish}`, background: `${t.bearish}1f`, color: t.bearish, borderRadius: 8, fontSize: 13, fontFamily: FONT_MONO }}>
              ERROR: {error}
            </div>
          )}

          {chain && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 32 }}>
              <Kpi label="CALLS OI" value={fmtCompact(chain.totals.callOI)} t={t} />
              <Kpi label="PUTS OI" value={fmtCompact(chain.totals.putOI)} t={t} />
              <Kpi label="PCR" value={chain.totals.pcr.toFixed(3)} t={t} accent={chain.totals.pcr > 1 ? t.bullish : t.bearish} />
              <Kpi label="DAYS TO EXPIRY" value={`${chain.daysToExpiry}`} t={t} />
            </div>
          )}

          {chain && (
            <div style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14, overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 1fr', borderBottom: `1px solid ${t.border}` }}>
                <div style={{ padding: '14px 20px', fontSize: 11, color: t.bullish, fontWeight: 600, letterSpacing: '0.14em', fontFamily: FONT_MONO, textAlign: 'center' }}>CALLS</div>
                <div style={{ padding: '14px 20px', fontSize: 11, color: t.text3, fontWeight: 600, letterSpacing: '0.14em', fontFamily: FONT_MONO, textAlign: 'center' }}>STRIKE</div>
                <div style={{ padding: '14px 20px', fontSize: 11, color: t.bearish, fontWeight: 600, letterSpacing: '0.14em', fontFamily: FONT_MONO, textAlign: 'center' }}>PUTS</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr) 120px repeat(5, 1fr)', padding: '8px 20px', borderBottom: `1px solid ${t.border}`, background: t.bg }}>
                {['LTP', 'IV%', 'Δ', 'OI', 'VOL', 'STRIKE', 'VOL', 'OI', 'Δ', 'IV%', 'LTP'].map((h, i) => (
                  <div key={i} style={{ fontSize: 10, color: t.text3, fontFamily: FONT_MONO, textAlign: i === 5 ? 'center' : 'right', letterSpacing: '0.04em' }}>{h}</div>
                ))}
              </div>

              <div style={{ maxHeight: 520, overflowY: 'auto' }}>
                {chain.strikes.map((row) => {
                  const stepGuess = SYMBOLS[symbol]?.strikeStep ?? 50;
                  const atm = Math.abs(row.strike - chain.spot) < stepGuess / 2;
                  const callItm = row.strike < chain.spot;
                  const putItm = row.strike > chain.spot;
                  return (
                    <div key={row.strike} style={{
                      display: 'grid', gridTemplateColumns: 'repeat(5, 1fr) 120px repeat(5, 1fr)',
                      padding: '12px 20px', borderBottom: `1px solid ${t.border}`,
                      background: atm ? t.accentSoft : 'transparent',
                    }}>
                      <Cell value={row.call.ltp.toFixed(2)} color={callItm ? t.bullish : t.text} bold={callItm} t={t} />
                      <Cell value={row.call.iv.toFixed(1)} color={t.text2} t={t} />
                      <Cell value={row.call.delta.toFixed(2)} color={t.text2} t={t} />
                      <Cell value={fmtCompact(row.call.oi)} color={t.text2} t={t} />
                      <Cell value={fmtCompact(row.call.volume)} color={t.text3} t={t} />
                      <div style={{ textAlign: 'center', fontFamily: FONT_MONO, fontWeight: 700, color: atm ? t.accent : t.text, fontSize: 14 }}>{row.strike}</div>
                      <Cell value={fmtCompact(row.put.volume)} color={t.text3} t={t} />
                      <Cell value={fmtCompact(row.put.oi)} color={t.text2} t={t} />
                      <Cell value={row.put.delta.toFixed(2)} color={t.text2} t={t} />
                      <Cell value={row.put.iv.toFixed(1)} color={t.text2} t={t} />
                      <Cell value={row.put.ltp.toFixed(2)} color={putItm ? t.bearish : t.text} bold={putItm} t={t} />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {chain && (
            <div style={{ marginTop: 16, fontSize: 11, color: t.text3, fontFamily: FONT_MONO, textAlign: 'center', letterSpacing: '0.04em' }}>
              {sourceFootnote(chain.source)} · UPDATED {new Date(chain.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function SourceBadge({ source, t }: { source: ChainSource; t: any }) {
  const map: Record<ChainSource, { label: string; color: string }> = {
    NSE_LIVE:                 { label: 'LIVE · NSE',                 color: t.bullish },
    COMPUTED_FROM_LIVE_SPOT:  { label: 'LIVE SPOT · COMPUTED CHAIN', color: t.warning },
    COMPUTED_DEMO:            { label: 'DEMO',                       color: t.text3 },
  };
  const cfg = map[source];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '4px 10px', borderRadius: 99,
      border: `1px solid ${cfg.color}`, background: `${cfg.color}1a`,
      color: cfg.color, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em',
      fontFamily: FONT_MONO,
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: 99, background: cfg.color,
        animation: source === 'NSE_LIVE' ? 'pulse 1.6s ease-in-out infinite' : undefined,
      }} />
      {cfg.label}
    </span>
  );
}

function sourceFootnote(source: ChainSource): string {
  switch (source) {
    case 'NSE_LIVE':                return 'SOURCE NSE.COM · DELAYED 15 MIN PER NSE RULES · GREEKS COMPUTED VIA BLACK-SCHOLES';
    case 'COMPUTED_FROM_LIVE_SPOT': return 'SPOT FROM YAHOO FINANCE · CHAIN COMPUTED VIA BLACK-SCHOLES (NSE BLOCKED)';
    case 'COMPUTED_DEMO':           return 'SYNTHETIC DEMO DATA · LIVE SOURCES UNAVAILABLE';
  }
}

function Cell({ value, color, bold }: any) {
  return (
    <div style={{
      textAlign: 'right', fontFamily: FONT_MONO, fontSize: 13,
      color, fontWeight: bold ? 700 : 400,
      fontVariantNumeric: 'tabular-nums',
    }}>{value}</div>
  );
}

function Kpi({ label, value, t, accent }: any) {
  return (
    <div style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, padding: '14px 16px' }}>
      <div style={{ fontSize: 10, color: t.text3, letterSpacing: '0.08em', fontFamily: FONT_MONO }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4, color: accent || t.text, fontFamily: FONT_MONO, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>{value}</div>
    </div>
  );
}

function Picker({ label, value, onChange, options, t }: any) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ fontSize: 10, color: t.text3, letterSpacing: '0.08em', fontFamily: FONT_MONO }}>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={{
        padding: '10px 14px', fontSize: 14, fontWeight: 500,
        background: t.surface, border: `1px solid ${t.border}`, borderRadius: 8,
        color: t.text, outline: 'none', cursor: 'pointer',
      }}>
        {options.map((o: any) => (
          <option key={o.value} value={o.value} style={{ background: t.surface, color: t.text }}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function fmtCompact(n: number): string {
  if (n >= 10000000) return (n / 10000000).toFixed(1) + 'Cr';
  if (n >= 100000) return (n / 100000).toFixed(1) + 'L';
  if (n >= 1000) return (n / 1000).toFixed(0) + 'K';
  return n.toString();
}

function eyebrow(t: any) {
  return {
    fontSize: 12, fontWeight: 600, letterSpacing: '0.14em',
    textTransform: 'uppercase' as const, color: t.accent,
    fontFamily: FONT_MONO,
  };
}
