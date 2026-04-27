'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useTheme } from './theme';
import { PayoffChart } from './payoff-chart';
import { Leg, computePayoffCurve, computeMetrics } from '@/app/lib/math/payoff';
import { greeks } from '@/app/lib/math/greeks';
import { STRATEGIES, getStrategy } from '@/app/lib/data/strategies-catalog';
import { SYMBOLS } from '@/app/lib/data/nse-fetcher';

const FONT_MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

type Props = { initialStrategy?: string };

export function StrategyBuilder({ initialStrategy = 'bull-call-spread' }: Props) {
  const { t } = useTheme();
  const [symbolKey, setSymbolKey] = useState('NIFTY');
  const [strategyId, setStrategyId] = useState(initialStrategy);
  const [days, setDays] = useState(14);

  const meta = SYMBOLS[symbolKey];
  const buildOpts = { daysToExpiry: days, iv: meta.iv, rate: 0.07, lotSize: meta.lotSize };

  const [legs, setLegs] = useState<Leg[]>(() => {
    const s = getStrategy(initialStrategy);
    return s ? s.build(meta.spot, meta.strikeStep, buildOpts) : [];
  });

  // Rebuild legs when strategy/symbol/days changes
  const reload = (id: string, sym: string, d: number) => {
    const m = SYMBOLS[sym];
    const s = getStrategy(id);
    if (!s || !m) return;
    setLegs(s.build(m.spot, m.strikeStep, { daysToExpiry: d, iv: m.iv, rate: 0.07, lotSize: m.lotSize }));
  };

  const updateLeg = (idx: number, patch: Partial<Leg>) => {
    setLegs(legs.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  };
  const removeLeg = (idx: number) => setLegs(legs.filter((_, i) => i !== idx));
  const addLeg = () => setLegs([...legs, {
    type: 'call', action: 'buy', strike: Math.round(meta.spot / meta.strikeStep) * meta.strikeStep,
    premium: 50, quantity: 1, lotSize: meta.lotSize,
  }]);

  // Net Greeks
  const netGreeks = useMemo(() => {
    const T = Math.max(0.001, days / 365);
    return legs.reduce((acc, leg) => {
      const g = greeks({ type: leg.type, S: meta.spot, K: leg.strike, T, r: 0.07, sigma: meta.iv });
      const dir = leg.action === 'buy' ? 1 : -1;
      const mult = dir * leg.quantity * leg.lotSize;
      return {
        delta: acc.delta + g.delta * mult,
        gamma: acc.gamma + g.gamma * mult,
        theta: acc.theta + g.theta * mult,
        vega: acc.vega + g.vega * mult,
      };
    }, { delta: 0, gamma: 0, theta: 0, vega: 0 });
  }, [legs, meta, days]);

  const metrics = useMemo(() => {
    const curve = computePayoffCurve(legs);
    return computeMetrics(curve, legs);
  }, [legs]);

  const currentStrategy = getStrategy(strategyId);

  return (
    <main style={{ background: t.bg, color: t.text, minHeight: '100vh' }}>
      <section style={{ padding: '64px clamp(20px, 5vw, 64px) 80px' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto' }}>

          {/* Header */}
          <div style={{ marginBottom: 32 }}>
            <div style={eyebrow(t)}>STRATEGY BUILDER</div>
            <h1 style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.05, margin: 0, color: t.text }}>
              {currentStrategy?.name || 'Custom Strategy'}
            </h1>
            <p style={{ fontSize: 16, color: t.text2, marginTop: 12, maxWidth: 720, lineHeight: 1.5 }}>
              {currentStrategy?.description || 'Add legs and watch the payoff diagram update in real time.'}
            </p>
          </div>

          {/* Top controls */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
            <Picker label="Strategy" t={t}
              value={strategyId}
              onChange={(v) => { setStrategyId(v); reload(v, symbolKey, days); }}
              options={STRATEGIES.map(s => ({ value: s.id, label: s.name }))} />
            <Picker label="Symbol" t={t}
              value={symbolKey}
              onChange={(v) => { setSymbolKey(v); reload(strategyId, v, days); }}
              options={Object.values(SYMBOLS).map(s => ({ value: s.symbol, label: s.symbol }))} />
            <Picker label="Days to expiry" t={t}
              value={String(days)}
              onChange={(v) => { setDays(Number(v)); reload(strategyId, symbolKey, Number(v)); }}
              options={[7, 14, 21, 30, 45, 60].map(n => ({ value: String(n), label: `${n} days` }))} />
          </div>

          {/* Main grid */}
          <div className="optaur-builder-grid" style={{ display: 'grid', gridTemplateColumns: '440px 1fr', gap: 24, alignItems: 'start' }}>

            {/* LEGS */}
            <div style={card(t)}>
              <div style={cardEyebrow(t)}>LEGS</div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
                {legs.map((leg, i) => (
                  <LegEditor key={i} leg={leg} onChange={p => updateLeg(i, p)} onRemove={() => removeLeg(i)}
                    spot={meta.spot} step={meta.strikeStep} idx={i} t={t} />
                ))}
                <button onClick={addLeg} style={{
                  padding: 12, borderRadius: 8, background: 'transparent',
                  border: `1px dashed ${t.accent}`, color: t.accent,
                  cursor: 'pointer', fontFamily: FONT_MONO, fontSize: 12, letterSpacing: '0.04em',
                }}>+ ADD LEG</button>
              </div>

              {/* Net Greeks */}
              <div style={{ marginTop: 24, paddingTop: 20, borderTop: `1px solid ${t.border}` }}>
                <div style={cardEyebrow(t)}>NET GREEKS</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginTop: 12 }}>
                  <GreekChip sym="Δ" name="Delta" value={netGreeks.delta.toFixed(2)} t={t} />
                  <GreekChip sym="Γ" name="Gamma" value={netGreeks.gamma.toFixed(4)} t={t} />
                  <GreekChip sym="Θ" name="Theta" value={netGreeks.theta.toFixed(2)} t={t} />
                  <GreekChip sym="ν" name="Vega" value={netGreeks.vega.toFixed(2)} t={t} />
                </div>
              </div>
            </div>

            {/* CHART + METRICS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <PayoffChart legs={legs} spot={meta.spot} height={420} />

              {/* Metrics row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                <Metric label="MAX PROFIT"
                  value={metrics.maxProfit > 0 ? `+₹${metrics.maxProfit.toLocaleString('en-IN')}` : '—'}
                  color={t.bullish} t={t} />
                <Metric label="MAX LOSS"
                  value={metrics.maxLoss < 0 ? `−₹${Math.abs(metrics.maxLoss).toLocaleString('en-IN')}` : '—'}
                  color={t.bearish} t={t} />
                <Metric label="BREAKEVEN"
                  value={metrics.breakevenPoints.length === 0 ? '—' : metrics.breakevenPoints.map(b => Math.round(b).toLocaleString('en-IN')).join(' / ')}
                  color={t.text} t={t} />
                <Metric label="RR RATIO"
                  value={metrics.riskRewardRatio == null ? '—' : `${metrics.riskRewardRatio}`}
                  color={t.accent} t={t} />
              </div>

              {/* Net premium tag */}
              <div style={{ fontSize: 12, color: t.text3, fontFamily: FONT_MONO, textAlign: 'right' }}>
                NET PREMIUM:{' '}
                <span style={{ color: metrics.netPremium > 0 ? t.bearish : t.bullish }}>
                  {metrics.netPremium > 0 ? '−' : '+'}₹{Math.abs(metrics.netPremium).toLocaleString('en-IN')}{' '}
                  {metrics.netPremium > 0 ? '(DEBIT)' : '(CREDIT)'}
                </span>
              </div>
            </div>
          </div>

          {/* Library link */}
          <div style={{ marginTop: 48, textAlign: 'center' }}>
            <Link href="/strategies" style={{
              color: t.accent, fontFamily: FONT_MONO, fontSize: 13, letterSpacing: '0.04em',
            }}>← BROWSE ALL 12 STRATEGIES</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

// ─── helpers ──────────────────────────────────────────────────

function eyebrow(t: any) {
  return {
    fontSize: 12, fontWeight: 600, letterSpacing: '0.14em',
    textTransform: 'uppercase' as const, color: t.accent,
    marginBottom: 16, fontFamily: FONT_MONO,
  };
}

function card(t: any) {
  return {
    background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14, padding: 24,
  };
}

function cardEyebrow(t: any) {
  return {
    fontSize: 11, fontWeight: 600, letterSpacing: '0.14em',
    textTransform: 'uppercase' as const, color: t.accent, fontFamily: FONT_MONO,
  };
}

function Picker({ label, value, onChange, options, t }: any) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ fontSize: 10, color: t.text3, letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: FONT_MONO }}>
        {label}
      </span>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={{
        padding: '10px 14px', fontSize: 14, fontWeight: 500,
        background: t.surface, border: `1px solid ${t.border}`, borderRadius: 8,
        color: t.text, outline: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans), sans-serif',
      }}>
        {options.map((o: any) => (
          <option key={o.value} value={o.value} style={{ background: t.surface, color: t.text }}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function LegEditor({ leg, onChange, onRemove, spot, step, idx, t }: any) {
  return (
    <div style={{
      background: t.card, border: `1px solid ${t.border}`, borderRadius: 10, padding: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 10, color: t.text3, letterSpacing: '0.08em', fontFamily: FONT_MONO }}>
          LEG {idx + 1}
        </span>
        <button onClick={onRemove} style={{
          background: 'transparent', border: 'none', color: t.text3,
          fontSize: 18, cursor: 'pointer', padding: '0 4px',
        }}>×</button>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
        {(['buy', 'sell'] as const).map(a => (
          <button key={a} onClick={() => onChange({ action: a })} style={{
            flex: 1, padding: '6px', fontSize: 11, fontWeight: 600, borderRadius: 4,
            background: leg.action === a ? (a === 'buy' ? t.bullish : t.bearish) : t.bg,
            color: leg.action === a ? t.bg : t.text2,
            border: `1px solid ${leg.action === a ? 'transparent' : t.border}`,
            letterSpacing: '0.04em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: FONT_MONO,
          }}>{a}</button>
        ))}
        {(['call', 'put'] as const).map(ty => (
          <button key={ty} onClick={() => onChange({ type: ty })} style={{
            flex: 1, padding: '6px', fontSize: 11, fontWeight: 600, borderRadius: 4,
            background: leg.type === ty ? t.accentSoft : t.bg,
            color: leg.type === ty ? t.accent : t.text2,
            border: `1px solid ${leg.type === ty ? t.accent : t.border}`,
            letterSpacing: '0.04em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: FONT_MONO,
          }}>{ty}</button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        <NumField label="STRIKE" value={leg.strike} step={step} onChange={(v) => onChange({ strike: v })} t={t} />
        <NumField label="PREMIUM" value={leg.premium} step={0.5} onChange={(v) => onChange({ premium: v })} t={t} />
        <NumField label="LOTS" value={leg.quantity} step={1} min={1} onChange={(v) => onChange({ quantity: v })} t={t} />
      </div>
    </div>
  );
}

function NumField({ label, value, onChange, step, min, t }: any) {
  return (
    <div>
      <div style={{ fontSize: 9, color: t.text3, letterSpacing: '0.08em', fontFamily: FONT_MONO, marginBottom: 4 }}>
        {label}
      </div>
      <input type="number" value={value} step={step} min={min}
        onChange={(e) => onChange(parseFloat(e.target.value || '0'))}
        style={{
          width: '100%', padding: '8px 10px', fontSize: 13, fontWeight: 600,
          background: t.bg, border: `1px solid ${t.border}`, borderRadius: 6,
          color: t.text, outline: 'none', fontFamily: FONT_MONO,
        }} />
    </div>
  );
}

function GreekChip({ sym, name, value, t }: any) {
  return (
    <div style={{ background: t.card, padding: '10px 14px', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{
        width: 28, height: 28, borderRadius: 6, background: t.accentSoft, color: t.accent,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, flexShrink: 0,
      }}>{sym}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 9, color: t.text3, letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: FONT_MONO }}>
          {name}
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, color: t.text, fontVariantNumeric: 'tabular-nums', fontFamily: FONT_MONO }}>
          {value}
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, color, t }: any) {
  return (
    <div style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, padding: '14px 16px' }}>
      <div style={{ fontSize: 10, color: t.text3, letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: FONT_MONO }}>
        {label}
      </div>
      <div style={{
        fontSize: 18, fontWeight: 700, color, marginTop: 6,
        letterSpacing: '-0.015em', fontVariantNumeric: 'tabular-nums', fontFamily: FONT_MONO,
      }}>
        {value}
      </div>
    </div>
  );
}
