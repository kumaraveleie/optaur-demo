'use client';

import { useMemo } from 'react';
import { useTheme } from './theme';
import { Leg, computePayoffCurve, computeMetrics } from '@/app/lib/math/payoff';

const FONT_MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

type Props = {
  legs: Leg[];
  spot: number;
  height?: number;
};

export function PayoffChart({ legs, spot, height = 380 }: Props) {
  const { t } = useTheme();

  const { curve, metrics, xMin, xMax, yMin, yMax } = useMemo(() => {
    if (legs.length === 0) {
      return { curve: [], metrics: null, xMin: spot * 0.9, xMax: spot * 1.1, yMin: -1000, yMax: 1000 };
    }
    const c = computePayoffCurve(legs);
    const m = computeMetrics(c, legs);
    const xMin = c[0]?.spot ?? spot * 0.9;
    const xMax = c[c.length - 1]?.spot ?? spot * 1.1;
    const yPad = (m.maxProfit - m.maxLoss) * 0.12 || 1000;
    const yMin = m.maxLoss - yPad;
    const yMax = m.maxProfit + yPad;
    return { curve: c, metrics: m, xMin, xMax, yMin, yMax };
  }, [legs, spot]);

  // SVG geometry
  const W = 720;
  const H = height;
  const padL = 12, padR = 12, padT = 24, padB = 36;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xFor = (s: number) => padL + ((s - xMin) / Math.max(1, xMax - xMin)) * plotW;
  const yFor = (v: number) => padT + (1 - (v - yMin) / Math.max(1, yMax - yMin)) * plotH;
  const yZero = yFor(0);

  // Build the polyline path
  const pathD = curve.length > 0
    ? curve.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xFor(p.spot)} ${yFor(p.pnl)}`).join(' ')
    : '';

  // Filled area split into bullish (green) and bearish (red)
  // Above zero = profit (green), below zero = loss (red)
  const bullishArea = curve.length > 0
    ? `${curve.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xFor(p.spot)} ${Math.min(yFor(p.pnl), yZero)}`).join(' ')} L ${xFor(xMax)} ${yZero} L ${xFor(xMin)} ${yZero} Z`
    : '';
  const bearishArea = curve.length > 0
    ? `${curve.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xFor(p.spot)} ${Math.max(yFor(p.pnl), yZero)}`).join(' ')} L ${xFor(xMax)} ${yZero} L ${xFor(xMin)} ${yZero} Z`
    : '';

  const xTickValues = useMemo(() => {
    const span = xMax - xMin;
    const step = span / 6;
    return Array.from({ length: 7 }, (_, i) => Math.round((xMin + i * step) / 50) * 50);
  }, [xMin, xMax]);

  return (
    <div style={{
      background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14,
      padding: 16, position: 'relative',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: '0 8px' }}>
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: t.accent, fontFamily: FONT_MONO }}>
          P/L AT EXPIRATION
        </div>
        <div style={{ fontSize: 11, color: t.text3, fontFamily: FONT_MONO }}>
          SPOT ₹{spot.toLocaleString('en-IN')}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
        {/* Gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((p) => (
          <line key={p} x1={padL} x2={W - padR}
            y1={padT + p * plotH} y2={padT + p * plotH}
            stroke={t.border} strokeWidth="0.5" />
        ))}

        {/* Bullish profit area */}
        {bullishArea && <path d={bullishArea} fill={t.bullish} opacity="0.10" />}
        {/* Bearish loss area */}
        {bearishArea && <path d={bearishArea} fill={t.bearish} opacity="0.08" />}

        {/* Zero line */}
        <line x1={padL} x2={W - padR} y1={yZero} y2={yZero}
          stroke={t.text3} strokeDasharray="3 4" strokeWidth="1" opacity="0.6" />

        {/* P/L curve */}
        {pathD && (
          <path d={pathD} stroke={t.accent} strokeWidth="2.5" fill="none"
            strokeLinejoin="round" strokeLinecap="round" />
        )}

        {/* Spot line */}
        <line x1={xFor(spot)} x2={xFor(spot)} y1={padT} y2={H - padB}
          stroke={t.warning} strokeWidth="1" strokeDasharray="2 3" opacity="0.7" />
        <text x={xFor(spot)} y={padT - 6} fontSize="10" fill={t.warning}
          textAnchor="middle" fontFamily={FONT_MONO}>SPOT</text>

        {/* Strike markers */}
        {legs.map((leg, i) => {
          const x = xFor(leg.strike);
          const isBuy = leg.action === 'buy';
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={yZero - 4} y2={yZero + 4}
                stroke={isBuy ? t.bullish : t.bearish} strokeWidth="2" />
              <text x={x} y={yZero + 18} fontSize="9" fill={t.text3}
                textAnchor="middle" fontFamily={FONT_MONO}>{leg.strike}</text>
            </g>
          );
        })}

        {/* Breakeven points */}
        {metrics?.breakevenPoints.map((be, i) => (
          <g key={i}>
            <circle cx={xFor(be)} cy={yZero} r="4" fill={t.warning} stroke={t.bg} strokeWidth="2" />
          </g>
        ))}

        {/* X axis labels */}
        {xTickValues.map((v) => (
          <text key={v} x={xFor(v)} y={H - 14} fontSize="10" fill={t.text3}
            textAnchor="middle" fontFamily={FONT_MONO}>{v}</text>
        ))}
      </svg>
    </div>
  );
}
