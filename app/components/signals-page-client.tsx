'use client';

import { useMemo, useState } from 'react';
import { useTheme } from './theme';
import { generateSignal, SignalAction } from '@/app/lib/signals/signal-engine';
import { FUNDAMENTALS, listSymbols } from '@/app/lib/data/mock-fundamentals';
import { SYMBOLS } from '@/app/lib/data/nse-fetcher';

const FONT_MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

export function SignalsPageClient() {
  const { t } = useTheme();
  const [symbol, setSymbol] = useState('RELIANCE');

  const report = useMemo(() => {
    const fundamentals = FUNDAMENTALS[symbol];
    const meta = SYMBOLS[symbol];
    if (!fundamentals || !meta) return null;
    return generateSignal(symbol, meta.spot, fundamentals);
  }, [symbol]);

  const meta = SYMBOLS[symbol];
  const fundamentals = FUNDAMENTALS[symbol];

  // Available stocks (intersection of fundamentals + spot prices)
  const available = listSymbols().filter(s => SYMBOLS[s]);

  const actionColor = (a: SignalAction) =>
    a === 'BUY' ? t.bullish : a === 'SELL' ? t.bearish : t.warning;

  return (
    <main style={{ background: t.bg, color: t.text, minHeight: '100vh' }}>
      <section style={{ padding: '64px clamp(20px, 5vw, 64px) 80px' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto' }}>

          {/* Header */}
          <div style={{ marginBottom: 32 }}>
            <div style={eyebrow(t)}>BUY/SELL SIGNAL ENGINE</div>
            <h1 style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.05, margin: 0, color: t.text }}>
              {report ? `Math says ${report.action}.` : 'Pick a stock.'}
              {report && (
                <span style={{ color: actionColor(report.action) }}> Here&rsquo;s why.</span>
              )}
            </h1>
            <p style={{ fontSize: 16, color: t.text2, marginTop: 12, maxWidth: 720, lineHeight: 1.5 }}>
              Each signal is a weighted vote of 6 indicators — RSI, MACD, SMA-50, Bollinger Bands, P/E vs sector, EPS growth.
              No black box: every indicator&rsquo;s value and reasoning is shown below.
            </p>
          </div>

          {/* Stock picker */}
          <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 10, color: t.text3, letterSpacing: '0.08em', fontFamily: FONT_MONO, marginRight: 8 }}>
              SYMBOL
            </span>
            <select value={symbol} onChange={(e) => setSymbol(e.target.value)} style={{
              padding: '10px 14px', fontSize: 14, fontWeight: 600,
              background: t.surface, border: `1px solid ${t.border}`, borderRadius: 8,
              color: t.text, outline: 'none', cursor: 'pointer',
              fontFamily: FONT_MONO, minWidth: 200,
            }}>
              {available.map((s) => (
                <option key={s} value={s} style={{ background: t.surface, color: t.text }}>
                  {s} — {FUNDAMENTALS[s]?.name}
                </option>
              ))}
            </select>
          </div>

          {report && meta && fundamentals && (
            <div style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 18, padding: 32 }}>
              {/* Signal header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 24, marginBottom: 28 }}>
                <div>
                  <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.025em' }}>{symbol}</div>
                  <div style={{ fontSize: 14, color: t.text2, marginTop: 4 }}>{fundamentals.name} · {fundamentals.sector}</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 12 }}>
                    <span style={{ fontSize: 26, fontWeight: 600, color: t.text2, fontVariantNumeric: 'tabular-nums', fontFamily: FONT_MONO, letterSpacing: '-0.02em' }}>
                      ₹{meta.spot.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span style={{ fontSize: 16, color: t.bullish, fontFamily: FONT_MONO }}>▲ +0.41%</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div style={{
                    padding: '12px 22px', borderRadius: 99,
                    background: actionColor(report.action), color: t.bg,
                    fontWeight: 700, fontSize: 18, letterSpacing: '0.04em',
                    display: 'inline-flex', alignItems: 'center', gap: 8,
                  }}>
                    <span style={{ width: 8, height: 8, borderRadius: 99, background: t.bg }} />
                    {report.action}
                  </div>
                  <div style={{
                    padding: '8px 18px', borderRadius: 99,
                    border: `1px solid ${actionColor(report.action)}`,
                    background: `${actionColor(report.action)}1f`,
                    color: actionColor(report.action),
                    fontFamily: FONT_MONO, textAlign: 'center',
                  }}>
                    <div style={{ fontSize: 9, letterSpacing: '0.08em', opacity: 0.7 }}>CONFIDENCE</div>
                    <div style={{ fontSize: 22, fontWeight: 700, marginTop: 2 }}>{Math.round(report.confidence * 100)}%</div>
                  </div>
                </div>
              </div>

              {/* Reasoning */}
              <div style={{ borderTop: `1px solid ${t.border}`, paddingTop: 24 }}>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: t.accent, fontFamily: FONT_MONO, marginBottom: 16 }}>
                  WHY THIS SIGNAL · {report.signals.length} INDICATORS
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {report.signals.map((row, i) => (
                    <div key={i} style={{
                      display: 'grid', gridTemplateColumns: '140px 100px 70px 1fr',
                      alignItems: 'center', gap: 16,
                      padding: '14px 18px', background: t.card, borderRadius: 8,
                    }}>
                      <div style={{ fontSize: 13, fontWeight: 600, fontFamily: FONT_MONO, color: t.text }}>
                        {row.indicator}
                      </div>
                      <div style={{ fontSize: 13, color: t.text2, fontFamily: FONT_MONO, fontVariantNumeric: 'tabular-nums' }}>
                        {row.value}
                      </div>
                      <div style={{
                        padding: '4px 8px', borderRadius: 4, textAlign: 'center',
                        background: `${actionColor(row.signal)}1f`, color: actionColor(row.signal),
                        fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
                      }}>
                        ● {row.signal}
                      </div>
                      <div style={{ fontSize: 13, color: t.text2 }}>
                        {row.reason}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Score */}
              <div style={{
                marginTop: 20, padding: '14px 18px',
                background: t.bg, border: `1px solid ${t.border}`, borderRadius: 8,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12,
                fontSize: 12, color: t.text3, fontFamily: FONT_MONO, letterSpacing: '0.04em',
              }}>
                <span>WEIGHTED SCORE: {report.totalScore} / {report.maxScore} POSSIBLE</span>
                <span>GENERATED {new Date(report.generatedAt).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' })}</span>
              </div>
            </div>
          )}

          <div style={{ marginTop: 24, fontSize: 12, color: t.text3, lineHeight: 1.6, padding: '16px 0' }}>
            <strong style={{ color: t.text2 }}>Disclaimer:</strong> Educational signals based on technical and fundamental indicators.
            Not investment advice. Consult a SEBI-registered investment advisor before making any trading decision.
          </div>
        </div>
      </section>
    </main>
  );
}

function eyebrow(t: any) {
  return {
    fontSize: 12, fontWeight: 600, letterSpacing: '0.14em',
    textTransform: 'uppercase' as const, color: t.accent,
    marginBottom: 18, fontFamily: FONT_MONO,
  };
}
