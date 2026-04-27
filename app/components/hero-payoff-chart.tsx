'use client';

import { useEffect, useState } from 'react';
import { useTheme } from './theme';

const FONT_MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

/**
 * Animated Iron Condor payoff diagram for the hero.
 * Auto-draws once on first render, then sits at full state.
 * Subtle ongoing animation: the spot marker oscillates.
 */
export function HeroPayoffChart() {
  const { t } = useTheme();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 1800;
    const tick = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / duration);
      setProgress(1 - Math.pow(1 - p, 3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Iron Condor on NIFTY — short put 22500, long put 22300 / short call 23200, long call 23400
  const W = 640, H = 440;

  // Drawing math
  // Anchors that define the Iron Condor wings
  const xs = [60, 110, 200, 380, 470, 580]; // x positions
  const profitY = 100;   // top of payoff zone
  const lossY = 360;     // bottom (max loss)
  const zeroY = 240;     // breakeven line

  const fullPath = `M ${xs[0]} ${lossY} L ${xs[1]} ${lossY} L ${xs[2]} ${profitY} L ${xs[3]} ${profitY} L ${xs[4]} ${lossY} L ${xs[5]} ${lossY}`;
  const fillPath = `${fullPath} L ${xs[5]} 380 L ${xs[0]} 380 Z`;

  // For draw-in animation: clip the path by progress along x-axis
  const totalLen = 1500; // approximate stroke length
  const dashOffset = (1 - progress) * totalLen;

  return (
    <div
      style={{
        background: t.surface,
        border: `1px solid ${t.border}`,
        borderRadius: 14,
        overflow: 'hidden',
        boxShadow: '0 30px 80px -30px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.02) inset',
      }}
    >
      {/* Window chrome */}
      <div style={{
        display: 'flex', alignItems: 'center', padding: '12px 16px',
        borderBottom: `1px solid ${t.border}`, gap: 14,
        background: 'rgba(255,255,255,0.015)',
      }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 99, background: '#FF5F57' }} />
          <span style={{ width: 10, height: 10, borderRadius: 99, background: '#FEBC2E' }} />
          <span style={{ width: 10, height: 10, borderRadius: 99, background: '#28C840' }} />
        </div>
        <div style={{
          flex: 1, fontSize: 12, color: t.text3,
          fontFamily: FONT_MONO, textAlign: 'center', letterSpacing: '-0.01em',
        }}>
          optaur.app / strategy-builder / iron-condor
        </div>
        <div style={{ width: 72 }} />
      </div>

      {/* Header */}
      <div style={{ padding: '20px 24px 4px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: t.text3 }}>
            IRON CONDOR · NIFTY
          </div>
          <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4, letterSpacing: '-0.02em' }}>
            22,300 / 22,500 / 23,200 / 23,400
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['1d', '1w', 'EXP'].map((l, i) => (
            <span key={l} style={{
              fontSize: 11, fontWeight: 500, padding: '4px 8px', borderRadius: 6,
              background: i === 2 ? t.accentSoft : 'transparent',
              color: i === 2 ? t.accent : t.text2,
              border: `1px solid ${i === 2 ? 'transparent' : t.border}`,
              fontFamily: FONT_MONO,
            }}>{l}</span>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div style={{ padding: '8px 12px 0' }}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
          {/* gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((p) => (
            <line key={p} x1={50} x2={W - 30} y1={70 + p * 320} y2={70 + p * 320}
              stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          ))}
          {/* zero line */}
          <line x1={50} x2={W - 30} y1={zeroY} y2={zeroY} stroke={t.text3} strokeDasharray="3 4" strokeWidth="1" />

          {/* Y axis labels */}
          <text x={45} y={108} fontSize="10" fill={t.text3} textAnchor="end" fontFamily={FONT_MONO}>+₹6,500</text>
          <text x={45} y={244} fontSize="10" fill={t.text3} textAnchor="end" fontFamily={FONT_MONO}>0</text>
          <text x={45} y={364} fontSize="10" fill={t.text3} textAnchor="end" fontFamily={FONT_MONO}>-₹3,500</text>

          {/* X axis labels */}
          {[22000, 22500, 22800, 23200, 23700].map((s, i) => (
            <text key={s} x={60 + i * 130} y={H - 22} fontSize="10" fill={t.text3} textAnchor="middle" fontFamily={FONT_MONO}>{s}</text>
          ))}

          {/* Filled area under curve */}
          <path
            d={fillPath}
            fill={t.accent}
            opacity={0.07 * progress}
          />
          {/* Main payoff line — animated draw */}
          <path
            d={fullPath}
            stroke={t.accent}
            strokeWidth="3"
            fill="none"
            strokeLinejoin="round"
            strokeDasharray={totalLen}
            strokeDashoffset={dashOffset}
          />

          {/* Spot marker */}
          {progress >= 0.85 && (
            <g>
              <line x1={290} y1={70} x2={290} y2={H - 30} stroke={t.warning} strokeWidth="1" strokeDasharray="2 3" opacity="0.7" />
              <text x={290} y={64} fontSize="10" fill={t.warning} textAnchor="middle" fontFamily={FONT_MONO}>SPOT 22,847</text>
              <circle cx={290} cy={profitY + 8} r="3" fill={t.warning} />
            </g>
          )}

          {/* Strike markers */}
          {progress >= 0.95 && (
            <g>
              {[200, 380].map((x, i) => (
                <circle key={i} cx={x} cy={profitY} r="3" fill={t.accent} />
              ))}
              {[110, 470].map((x, i) => (
                <circle key={i} cx={x} cy={lossY} r="3" fill={t.accent} opacity="0.5" />
              ))}
            </g>
          )}
        </svg>
      </div>

      {/* Metrics */}
      <div style={{ padding: '16px 24px 24px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
        {[
          { label: 'MAX PROFIT', val: '+₹6,500', color: t.bullish },
          { label: 'MAX LOSS', val: '-₹3,500', color: t.bearish },
          { label: 'BREAKEVEN', val: '22,665 / 23,335', color: t.text },
        ].map((m) => (
          <div key={m.label} style={{
            padding: '12px 14px', background: t.card,
            border: `1px solid ${t.border}`, borderRadius: 10,
          }}>
            <div style={{ fontSize: 10, color: t.text3, fontWeight: 500, letterSpacing: '0.06em', fontFamily: FONT_MONO }}>
              {m.label}
            </div>
            <div style={{
              fontSize: 16, fontWeight: 700, marginTop: 4, color: m.color,
              letterSpacing: '-0.01em', fontVariantNumeric: 'tabular-nums', fontFamily: FONT_MONO,
            }}>
              {m.val}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
