'use client';

import Link from 'next/link';
import { useTheme } from './theme';
import { STRATEGIES, StrategyTag, StrategyOutlook } from '@/app/lib/data/strategies-catalog';
import { computePayoffCurve } from '@/app/lib/math/payoff';
import { SYMBOLS } from '@/app/lib/data/nse-fetcher';

const FONT_MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

export function StrategyLibrary() {
  const { t } = useTheme();
  const niftyMeta = SYMBOLS.NIFTY;
  const buildOpts = { daysToExpiry: 14, iv: niftyMeta.iv, rate: 0.07, lotSize: niftyMeta.lotSize };

  return (
    <main style={{ background: t.bg, color: t.text, minHeight: '100vh' }}>
      <section style={{ padding: '64px clamp(20px, 5vw, 64px) 80px' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto' }}>
          <div style={{ marginBottom: 40, maxWidth: 720 }}>
            <div style={eyebrow(t)}>STRATEGY LIBRARY</div>
            <h1 style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.05, margin: 0, color: t.text }}>
              12 strategies. One click to visualize.
            </h1>
            <p style={{ fontSize: 18, color: t.text2, marginTop: 14, lineHeight: 1.55 }}>
              From Long Call to Iron Condor. Each card shows the strategy&rsquo;s outlook, difficulty, and a mini payoff thumbnail computed live from Black-Scholes pricing on NIFTY at ₹{niftyMeta.spot.toLocaleString('en-IN')}.
            </p>
          </div>

          <div className="optaur-strategies-grid" style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16,
          }}>
            {STRATEGIES.map((s) => {
              const legs = s.build(niftyMeta.spot, niftyMeta.strikeStep, buildOpts);
              const curve = computePayoffCurve(legs);
              return (
                <Link key={s.id} href={`/strategy-builder?strategy=${s.id}`} style={{ textDecoration: 'none' }}>
                  <div style={{
                    background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14,
                    padding: 22, height: '100%',
                    display: 'flex', flexDirection: 'column',
                    transition: 'all 200ms ease', cursor: 'pointer',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
                      <div style={{ fontSize: 17, fontWeight: 700, color: t.text, letterSpacing: '-0.02em' }}>{s.name}</div>
                      <Tag tag={s.tag} t={t} />
                    </div>
                    <div style={{ fontSize: 13, color: t.text2, marginBottom: 14 }}>{s.short}</div>

                    {/* Mini payoff */}
                    <div style={{ marginTop: 'auto', height: 80, background: t.card, borderRadius: 8, padding: 10, position: 'relative' }}>
                      <MiniPayoff curve={curve} t={t} />
                    </div>

                    <div style={{ marginTop: 12, fontSize: 11, color: t.accent, fontFamily: FONT_MONO, letterSpacing: '0.04em' }}>
                      OPEN IN BUILDER →
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}

function MiniPayoff({ curve, t }: any) {
  if (curve.length === 0) return null;
  const W = 280, H = 60;
  const xs = curve.map((p: any) => p.spot);
  const ys = curve.map((p: any) => p.pnl);
  const xMin = Math.min(...xs), xMax = Math.max(...xs);
  const yMin = Math.min(...ys), yMax = Math.max(...ys);
  const yPad = (yMax - yMin) * 0.1 || 100;
  const yLo = yMin - yPad, yHi = yMax + yPad;
  const xFor = (x: number) => ((x - xMin) / Math.max(1, xMax - xMin)) * W;
  const yFor = (y: number) => H - ((y - yLo) / Math.max(1, yHi - yLo)) * H;
  const yZero = yFor(0);
  const path = curve.map((p: any, i: number) => `${i === 0 ? 'M' : 'L'} ${xFor(p.spot)} ${yFor(p.pnl)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="none">
      <line x1="0" x2={W} y1={yZero} y2={yZero} stroke={t.text3} strokeWidth="0.5" strokeDasharray="2 3" />
      <path d={path} stroke={t.accent} strokeWidth="2" fill="none" strokeLinejoin="round" />
    </svg>
  );
}

function Tag({ tag, t }: { tag: StrategyTag; t: any }) {
  const color = tag === 'BEGINNER' ? t.bullish : tag === 'INTERMEDIATE' ? t.warning : t.bearish;
  return (
    <span style={{
      fontSize: 9, fontWeight: 700, padding: '3px 7px', borderRadius: 3,
      background: `${color}1f`, color,
      letterSpacing: '0.06em', fontFamily: FONT_MONO, whiteSpace: 'nowrap',
    }}>{tag}</span>
  );
}

function eyebrow(t: any) {
  return {
    fontSize: 12, fontWeight: 600, letterSpacing: '0.14em',
    textTransform: 'uppercase' as const, color: t.accent,
    marginBottom: 18, fontFamily: FONT_MONO,
  };
}
