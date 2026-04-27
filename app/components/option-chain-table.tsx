'use client';

import { useState, useMemo } from 'react';
import { useTheme } from './theme';
import { buildOptionChain, SYMBOLS, OptionChain } from '@/app/lib/data/nse-fetcher';

const FONT_MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

export function OptionChainTable() {
  const { t } = useTheme();
  const [symbol, setSymbol] = useState('NIFTY');
  const [days, setDays] = useState(14);

  const chain: OptionChain = useMemo(() => buildOptionChain(symbol, days), [symbol, days]);

  return (
    <main style={{ background: t.bg, color: t.text, minHeight: '100vh' }}>
      <section style={{ padding: '64px clamp(20px, 5vw, 64px) 80px' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto' }}>

          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 24, marginBottom: 32 }}>
            <div>
              <div style={eyebrow(t)}>OPTION CHAIN · DELAYED 15 MIN</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 700, letterSpacing: '-0.035em', margin: 0, color: t.text }}>
                  {chain.symbol}
                </h1>
                <span style={{ fontSize: 28, fontWeight: 600, color: t.text2, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', fontFamily: FONT_MONO }}>
                  ₹{chain.spot.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span style={{ fontSize: 16, color: t.bullish, fontFamily: FONT_MONO }}>
                  ▲ +0.41%
                </span>
              </div>
              <div style={{ fontSize: 13, color: t.text3, marginTop: 8, fontFamily: FONT_MONO }}>
                EXPIRY {chain.expiry.toUpperCase()}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <Picker label="Symbol" value={symbol} onChange={setSymbol} options={Object.keys(SYMBOLS).map(k => ({ value: k, label: k }))} t={t} />
              <Picker label="Expiry" value={String(days)} onChange={(v) => setDays(Number(v))} options={[7, 14, 21, 30].map(n => ({ value: String(n), label: `${n} days` }))} t={t} />
            </div>
          </div>

          {/* KPI strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 32 }}>
            <Kpi label="CALLS OI" value={fmtCompact(chain.totals.callOI)} t={t} />
            <Kpi label="PUTS OI" value={fmtCompact(chain.totals.putOI)} t={t} />
            <Kpi label="PCR" value={chain.totals.pcr.toFixed(3)} t={t}
              accent={chain.totals.pcr > 1 ? t.bullish : t.bearish} />
            <Kpi label="DAYS TO EXPIRY" value={`${chain.daysToExpiry}`} t={t} />
          </div>

          {/* Table */}
          <div style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14, overflow: 'hidden' }}>
            {/* Group header */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 1fr', borderBottom: `1px solid ${t.border}` }}>
              <div style={{ padding: '14px 20px', fontSize: 11, color: t.bullish, fontWeight: 600, letterSpacing: '0.14em', fontFamily: FONT_MONO, textAlign: 'center' }}>
                CALLS
              </div>
              <div style={{ padding: '14px 20px', fontSize: 11, color: t.text3, fontWeight: 600, letterSpacing: '0.14em', fontFamily: FONT_MONO, textAlign: 'center' }}>
                STRIKE
              </div>
              <div style={{ padding: '14px 20px', fontSize: 11, color: t.bearish, fontWeight: 600, letterSpacing: '0.14em', fontFamily: FONT_MONO, textAlign: 'center' }}>
                PUTS
              </div>
            </div>

            {/* Column headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr) 120px repeat(5, 1fr)', padding: '8px 20px', borderBottom: `1px solid ${t.border}`, background: t.bg }}>
              {['LTP', 'IV%', 'Δ', 'OI', 'VOL', 'STRIKE', 'VOL', 'OI', 'Δ', 'IV%', 'LTP'].map((h, i) => (
                <div key={i} style={{ fontSize: 10, color: t.text3, fontFamily: FONT_MONO, textAlign: i === 5 ? 'center' : (i < 5 ? 'right' : 'right'), letterSpacing: '0.04em' }}>
                  {h}
                </div>
              ))}
            </div>

            {/* Rows */}
            <div style={{ maxHeight: 520, overflowY: 'auto' }}>
              {chain.strikes.map((row) => {
                const atm = Math.abs(row.strike - chain.spot) < SYMBOLS[symbol].strikeStep / 2;
                const callItm = row.strike < chain.spot;
                const putItm = row.strike > chain.spot;
                return (
                  <div key={row.strike} style={{
                    display: 'grid', gridTemplateColumns: 'repeat(5, 1fr) 120px repeat(5, 1fr)',
                    padding: '12px 20px', borderBottom: `1px solid ${t.border}`,
                    background: atm ? t.accentSoft : 'transparent',
                  }}>
                    <Cell value={row.call.ltp.toFixed(2)} mono color={callItm ? t.bullish : t.text} bold={callItm} t={t} />
                    <Cell value={row.call.iv.toFixed(1)} mono color={t.text2} t={t} />
                    <Cell value={row.call.delta.toFixed(2)} mono color={t.text2} t={t} />
                    <Cell value={fmtCompact(row.call.oi)} mono color={t.text2} t={t} />
                    <Cell value={fmtCompact(row.call.volume)} mono color={t.text3} t={t} />
                    <div style={{ textAlign: 'center', fontFamily: FONT_MONO, fontWeight: 700, color: atm ? t.accent : t.text, fontSize: 14 }}>
                      {row.strike}
                    </div>
                    <Cell value={fmtCompact(row.put.volume)} mono color={t.text3} t={t} />
                    <Cell value={fmtCompact(row.put.oi)} mono color={t.text2} t={t} />
                    <Cell value={row.put.delta.toFixed(2)} mono color={t.text2} t={t} />
                    <Cell value={row.put.iv.toFixed(1)} mono color={t.text2} t={t} />
                    <Cell value={row.put.ltp.toFixed(2)} mono color={putItm ? t.bearish : t.text} bold={putItm} t={t} />
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ marginTop: 16, fontSize: 12, color: t.text3, fontFamily: FONT_MONO, textAlign: 'center' }}>
            GREEKS COMPUTED VIA BLACK-SCHOLES · UPDATES ON CACHE REFRESH
          </div>
        </div>
      </section>
    </main>
  );
}

function Cell({ value, color, bold, t }: any) {
  return (
    <div style={{
      textAlign: 'right', fontFamily: FONT_MONO, fontSize: 13,
      color, fontWeight: bold ? 700 : 400,
      fontVariantNumeric: 'tabular-nums',
    }}>
      {value}
    </div>
  );
}

function Kpi({ label, value, t, accent }: any) {
  return (
    <div style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, padding: '14px 16px' }}>
      <div style={{ fontSize: 10, color: t.text3, letterSpacing: '0.08em', fontFamily: FONT_MONO }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4, color: accent || t.text, fontFamily: FONT_MONO, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
        {value}
      </div>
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
    marginBottom: 8, fontFamily: FONT_MONO,
  };
}
