'use client';

import { useMemo, useState } from 'react';
import { useTheme } from './theme';
import { bsPrice, intrinsicValue } from '@/app/lib/math/black-scholes';
import { greeks } from '@/app/lib/math/greeks';

const FONT_MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

export function GreeksCalculator() {
  const { t } = useTheme();
  const [type, setType] = useState<'call' | 'put'>('call');
  const [spot, setSpot] = useState(22847.5);
  const [strike, setStrike] = useState(23000);
  const [days, setDays] = useState(14);
  const [iv, setIv] = useState(14.2);
  const [rate, setRate] = useState(7.0);
  const [div, setDiv] = useState(0.0);

  const result = useMemo(() => {
    const inputs = {
      type,
      S: Number(spot),
      K: Number(strike),
      T: Math.max(0.001, Number(days) / 365),
      r: Number(rate) / 100,
      sigma: Math.max(0.001, Number(iv) / 100),
      q: Number(div) / 100,
    };
    const price = bsPrice(inputs);
    const intrinsic = intrinsicValue({ type, S: inputs.S, K: inputs.K });
    const time_value = Math.max(0, price - intrinsic);
    const g = greeks(inputs);
    return { price, intrinsic, time_value, ...g };
  }, [type, spot, strike, days, iv, rate, div]);

  return (
    <main style={{ background: t.bg, color: t.text, minHeight: '100vh' }}>
      <section style={{ padding: '64px clamp(20px, 5vw, 64px)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: 40, maxWidth: 720 }}>
            <div style={{
              fontSize: 12, fontWeight: 600, letterSpacing: '0.14em',
              textTransform: 'uppercase', color: t.accent, marginBottom: 18, fontFamily: FONT_MONO,
            }}>
              BLACK-SCHOLES GREEKS CALCULATOR
            </div>
            <h1 style={{
              fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 700,
              letterSpacing: '-0.035em', lineHeight: 1.05, margin: 0, color: t.text,
            }}>
              Price &amp; Greeks. Instantly.
            </h1>
            <p style={{ fontSize: 18, color: t.text2, marginTop: 16, lineHeight: 1.55 }}>
              Real Black-Scholes pricing with all five analytical Greeks — Delta, Gamma, Theta, Vega, Rho.
              Edit any input on the left, watch the math update on the right. No external API calls — all computed
              client-side via pure JS.
            </p>
          </div>

          <div className="optaur-greeks-grid" style={{
            display: 'grid', gridTemplateColumns: '480px 1fr', gap: 24, alignItems: 'start',
          }}>
            {/* INPUTS */}
            <div style={card(t)}>
              <div style={cardEyebrow(t)}>INPUTS</div>

              {/* Type toggle */}
              <Field label="Option type" t={t}>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['call', 'put'] as const).map((opt) => (
                    <button key={opt} onClick={() => setType(opt)} style={{
                      flex: 1, padding: '12px', fontSize: 14, fontWeight: 600,
                      borderRadius: 8, cursor: 'pointer',
                      background: type === opt ? (opt === 'call' ? t.bullish : t.bearish) : t.bg,
                      color: type === opt ? t.bg : t.text,
                      border: `1px solid ${type === opt ? 'transparent' : t.border}`,
                      letterSpacing: '0.04em', textTransform: 'uppercase',
                    }}>
                      {opt}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Spot price" t={t}>
                <NumInput value={spot} onChange={setSpot} step={0.5} t={t} />
              </Field>
              <Field label="Strike price" t={t}>
                <NumInput value={strike} onChange={setStrike} step={50} t={t} />
              </Field>
              <Field label="Days to expiry" t={t}>
                <NumInput value={days} onChange={setDays} step={1} min={1} t={t} />
              </Field>
              <Field label="Volatility (annual %)" t={t}>
                <NumInput value={iv} onChange={setIv} step={0.5} min={0.5} t={t} suffix="%" />
              </Field>
              <Field label="Risk-free rate (annual %)" t={t}>
                <NumInput value={rate} onChange={setRate} step={0.25} t={t} suffix="%" />
              </Field>
              <Field label="Dividend yield (annual %)" t={t}>
                <NumInput value={div} onChange={setDiv} step={0.25} t={t} suffix="%" />
              </Field>
            </div>

            {/* OUTPUTS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Fair value */}
              <div style={card(t)}>
                <div style={cardEyebrow(t)}>FAIR VALUE</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                  <ValueBlock label="OPTION PRICE" value={`₹${fmt(result.price, 2)}`} color={t.accent} t={t} large />
                  <ValueBlock label="INTRINSIC" value={`₹${fmt(result.intrinsic, 2)}`} color={t.text2} t={t} />
                  <ValueBlock label="TIME VALUE" value={`₹${fmt(result.time_value, 2)}`} color={t.text} t={t} />
                </div>
              </div>

              {/* Greeks */}
              <div style={card(t)}>
                <div style={cardEyebrow(t)}>GREEKS</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
                  <GreekTile sym="Δ" name="Delta" value={fmt(result.delta, 4)}
                    desc="Price sensitivity per ₹1 spot move" t={t} />
                  <GreekTile sym="Γ" name="Gamma" value={fmt(result.gamma, 6)}
                    desc="Delta sensitivity per ₹1 spot move" t={t} />
                  <GreekTile sym="Θ" name="Theta" value={fmt(result.theta, 4)}
                    desc="P/L per day from time decay" t={t} />
                  <GreekTile sym="ν" name="Vega" value={fmt(result.vega, 4)}
                    desc="P/L per 1% IV change" t={t} />
                </div>
                <div style={{ marginTop: 14 }}>
                  <GreekTile wide sym="ρ" name="Rho" value={fmt(result.rho, 4)}
                    desc="P/L per 1% interest rate change" t={t} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

// ─── helpers ──────────────────────────────────────────────────

function fmt(n: number, decimals: number) {
  if (!isFinite(n)) return '—';
  return n.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function Field({ label, children, t }: any) {
  return (
    <div style={{ marginTop: 18 }}>
      <div style={{ fontSize: 11, color: t.text3, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 8, fontFamily: FONT_MONO }}>
        {label}
      </div>
      {children}
    </div>
  );
}

function NumInput({ value, onChange, step = 1, min, suffix, t }: any) {
  return (
    <div style={{ position: 'relative' }}>
      <input
        type="number"
        value={value}
        step={step}
        min={min}
        onChange={(e) => onChange(parseFloat(e.target.value || '0'))}
        style={{
          width: '100%', padding: '12px 14px', fontSize: 17, fontWeight: 600,
          background: t.bg, border: `1px solid ${t.border}`, borderRadius: 8,
          color: t.text, outline: 'none', fontFamily: FONT_MONO,
          letterSpacing: '-0.005em',
        }}
      />
      {suffix && (
        <span style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: t.text3, fontFamily: FONT_MONO, fontSize: 14 }}>
          {suffix}
        </span>
      )}
    </div>
  );
}

function ValueBlock({ label, value, color, t, large }: any) {
  return (
    <div>
      <div style={{ fontSize: 10, color: t.text3, fontWeight: 600, letterSpacing: '0.08em', fontFamily: FONT_MONO }}>
        {label}
      </div>
      <div style={{
        fontSize: large ? 36 : 26, fontWeight: 700, marginTop: 6,
        color, letterSpacing: '-0.025em', fontVariantNumeric: 'tabular-nums', fontFamily: FONT_MONO, lineHeight: 1.1,
      }}>
        {value}
      </div>
    </div>
  );
}

function GreekTile({ sym, name, value, desc, t, wide }: any) {
  return (
    <div style={{
      padding: 18, background: t.card, borderRadius: 10,
      border: `1px solid ${t.border}`,
      display: 'flex', alignItems: 'flex-start', gap: 14,
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 10,
        background: t.accentSoft, color: t.accent,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 22, fontWeight: 700, flexShrink: 0,
      }}>
        {sym}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span style={{ fontSize: 13, color: t.text3, letterSpacing: '0.04em', textTransform: 'uppercase', fontFamily: FONT_MONO }}>
            {name}
          </span>
          <span style={{
            fontSize: 22, fontWeight: 700, color: t.text,
            letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', fontFamily: FONT_MONO,
          }}>
            {value}
          </span>
        </div>
        <div style={{ fontSize: 12, color: t.text3, marginTop: 4, lineHeight: 1.4 }}>
          {desc}
        </div>
      </div>
    </div>
  );
}

function card(t: any) {
  return {
    background: t.surface,
    border: `1px solid ${t.border}`,
    borderRadius: 14,
    padding: 28,
  };
}

function cardEyebrow(t: any) {
  return {
    fontSize: 11, fontWeight: 600, letterSpacing: '0.14em',
    textTransform: 'uppercase' as const, color: t.accent, fontFamily: FONT_MONO,
    marginBottom: 8,
  };
}
