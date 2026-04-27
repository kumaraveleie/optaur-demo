'use client';

import Link from 'next/link';
import { useTheme } from './theme';
import { HeroPayoffChart } from './hero-payoff-chart';

const FONT_MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

export function Homepage() {
  const { t } = useTheme();
  return (
    <main style={{ background: t.bg, color: t.text }}>
      {/* HERO */}
      <section style={{ padding: '88px clamp(20px, 5vw, 64px) 64px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div className="optaur-hero-grid" style={{ display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: 56, alignItems: 'center' }}>
            <div>
              {/* Beta pill */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 11px',
                borderRadius: 99, background: t.accentSoft, color: t.accent,
                fontSize: 12, fontWeight: 500, marginBottom: 24,
                border: `1px solid ${t.accent}33`,
                fontFamily: FONT_MONO, letterSpacing: '0.04em',
              }}>
                <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent }} />
                PRIVATE BETA · 47 TRADERS
              </div>
              <h1 style={{
                fontSize: 'clamp(44px, 7vw, 76px)', fontWeight: 700, lineHeight: 1.0,
                letterSpacing: '-0.04em', margin: 0, color: t.text,
              }}>
                The Greeks
              </h1>
              <h1 style={{
                fontSize: 'clamp(44px, 7vw, 76px)', fontWeight: 700, lineHeight: 1.0,
                letterSpacing: '-0.04em', margin: 0, color: t.accent,
              }}>
                don&rsquo;t blink.
              </h1>
              <p style={{
                fontSize: 'clamp(16px, 2vw, 19px)', lineHeight: 1.55, color: t.text2,
                marginTop: 26, maxWidth: 540,
              }}>
                Real Black-Scholes pricing, full options Greeks, 12 pre-built strategies, AI-driven buy/sell signals.
                For traders who let the math decide, not the gut.
              </p>
              <div style={{ display: 'flex', gap: 10, marginTop: 32, flexWrap: 'wrap' }}>
                <Link href="/strategy-builder" style={primaryCta(t)}>Try the builder →</Link>
                <Link href="/option-chain" style={secondaryCta(t)}>See live chain</Link>
              </div>
              <div style={{
                marginTop: 32, fontSize: 13, color: t.text3, lineHeight: 1.6,
                paddingTop: 20, borderTop: `1px solid ${t.border}`, maxWidth: 520,
              }}>
                Used by traders at <span style={{ color: t.text2 }}>Zerodha</span>,{' '}
                <span style={{ color: t.text2 }}>Upstox</span>,{' '}
                <span style={{ color: t.text2 }}>Angel One</span>, and 4 other Indian brokers.
              </div>
            </div>
            <div style={{ position: 'relative' }}>
              <div style={{
                position: 'absolute', inset: '-40px -20px', borderRadius: 40,
                background: `radial-gradient(60% 60% at 70% 30%, ${t.accent}22, transparent 70%)`,
                filter: 'blur(40px)', pointerEvents: 'none',
              }} />
              <div style={{ position: 'relative' }}>
                <HeroPayoffChart />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BROKER LOGO STRIP */}
      <section style={{ background: t.surface, padding: '48px clamp(20px, 5vw, 64px)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{
            fontSize: 12, color: t.text3, fontWeight: 600, letterSpacing: '0.12em',
            textTransform: 'uppercase', textAlign: 'center', marginBottom: 28, fontFamily: FONT_MONO,
          }}>
            Connect your account from
          </div>
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            flexWrap: 'wrap', gap: 24,
          }}>
            {['Zerodha', 'Upstox', 'Angel One', 'Dhan', 'ICICIdirect', '5paisa'].map((b) => (
              <div key={b} style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 18, fontWeight: 600, color: t.text2, opacity: 0.65, letterSpacing: '-0.01em',
              }}>
                {b}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section style={{ padding: '120px clamp(20px, 5vw, 64px)' }}>
        <div style={{ maxWidth: 880, margin: '0 auto', textAlign: 'center' }}>
          <Eyebrow t={t}>The gap</Eyebrow>
          <p style={{
            fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 500, lineHeight: 1.18,
            color: t.text, letterSpacing: '-0.03em', margin: 0,
          }}>
            Manual options trading is slow, emotional, and{' '}
            <span style={{ color: t.text3 }}>expensive.</span>
          </p>
          <p style={{
            fontSize: 19, color: t.text2, marginTop: 28, lineHeight: 1.55,
            maxWidth: 640, margin: '28px auto 0',
          }}>
            The Greeks don&rsquo;t panic. The math doesn&rsquo;t hesitate. Let the numbers run the trade.
          </p>
        </div>
      </section>

      {/* BENTO FEATURES */}
      <section style={{ padding: '0 clamp(20px, 5vw, 64px) 96px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ marginBottom: 44, maxWidth: 720 }}>
            <Eyebrow t={t}>What it does</Eyebrow>
            <h2 style={{
              fontSize: 'clamp(32px, 4vw, 44px)', fontWeight: 600,
              letterSpacing: '-0.03em', lineHeight: 1.1, margin: 0, color: t.text,
            }}>
              The full options stack. One platform.
            </h2>
          </div>
          <div className="optaur-bento" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {/* Dominant — Strategy Builder */}
            <div style={{
              ...tile(t),
              gridColumn: 'span 2', gridRow: 'span 2',
            }}>
              <Eyebrow t={t}>Strategy builder</Eyebrow>
              <h3 style={tileHead(t)}>Drag a strike, watch the payoff redraw.</h3>
              <p style={tileSub(t)}>
                Pick a template or build from scratch. <strong style={{ color: t.text }}>Real-time payoff diagrams</strong>{' '}
                with max profit, max loss, breakevens, and probability of profit. Net Greeks update live.
              </p>
              <div style={{ marginTop: 'auto', paddingTop: 24 }}>
                <Link href="/strategy-builder" style={inlineLink(t)}>Open builder →</Link>
              </div>
            </div>

            {/* Greeks calculator */}
            <div style={tile(t)}>
              <Eyebrow t={t}>Greeks calculator</Eyebrow>
              <h3 style={tileHeadSmall(t)}>Δ Γ Θ ν ρ — all five, live.</h3>
              <p style={tileSubSmall(t)}>
                Black-Scholes pricing with full analytical Greeks.
              </p>
              <div style={{ marginTop: 'auto', paddingTop: 18 }}>
                <Link href="/greeks" style={inlineLink(t)}>Calculate →</Link>
              </div>
            </div>

            {/* Live option chain */}
            <div style={tile(t)}>
              <Eyebrow t={t}>Live option chain</Eyebrow>
              <h3 style={tileHeadSmall(t)}>NIFTY · BANKNIFTY · stocks.</h3>
              <p style={tileSubSmall(t)}>
                Strike-by-strike with IV, OI, and recomputed Greeks.
              </p>
              <div style={{ marginTop: 'auto', paddingTop: 18 }}>
                <Link href="/option-chain" style={inlineLink(t)}>Open chain →</Link>
              </div>
            </div>

            {/* Strategy library */}
            <div style={tile(t)}>
              <Eyebrow t={t}>Strategy library</Eyebrow>
              <h3 style={tileHeadSmall(t)}>12 strategies. One click.</h3>
              <p style={tileSubSmall(t)}>
                Long Call to Iron Condor — pick, visualize, ship.
              </p>
              <div style={{ marginTop: 'auto', paddingTop: 18 }}>
                <Link href="/strategies" style={inlineLink(t)}>Browse →</Link>
              </div>
            </div>

            {/* Buy/sell signals */}
            <div style={tile(t)}>
              <Eyebrow t={t}>Buy/sell signals</Eyebrow>
              <h3 style={tileHeadSmall(t)}>Math says BUY. Here&rsquo;s why.</h3>
              <p style={tileSubSmall(t)}>
                6-indicator engine with full reasoning. No black box.
              </p>
              <div style={{ marginTop: 'auto', paddingTop: 18 }}>
                <Link href="/signals" style={inlineLink(t)}>See signals →</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section style={{ padding: '60px clamp(20px, 5vw, 64px) 80px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{
            textAlign: 'center', padding: '80px 32px',
            background: t.surface, border: `1px solid ${t.border}`, borderRadius: 24,
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', inset: 0,
              background: `radial-gradient(60% 80% at 50% 0%, ${t.accent}1f, transparent 70%)`,
              pointerEvents: 'none',
            }} />
            <div style={{ position: 'relative' }}>
              <h2 style={{
                fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: 700,
                letterSpacing: '-0.035em', lineHeight: 1.08, margin: 0, color: t.text,
              }}>
                Trade like math, not like gut.
              </h2>
              <p style={{ fontSize: 19, color: t.text2, marginTop: 16, lineHeight: 1.5 }}>
                Free to try. Connect your broker when you&rsquo;re ready.
              </p>
              <div style={{ marginTop: 32 }}>
                <Link href="/strategy-builder" style={primaryCta(t)}>Try the builder →</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function Eyebrow({ children, t }: any) {
  return (
    <div style={{
      fontSize: 12, fontWeight: 600, letterSpacing: '0.14em',
      textTransform: 'uppercase', color: t.accent, marginBottom: 18,
      fontFamily: FONT_MONO,
    }}>{children}</div>
  );
}

function tile(t: any) {
  return {
    background: t.surface,
    border: `1px solid ${t.border}`,
    borderRadius: 16,
    padding: 28,
    display: 'flex',
    flexDirection: 'column' as const,
    transition: 'border-color 200ms ease',
  };
}
function tileHead(t: any) {
  return { fontSize: 28, fontWeight: 600, letterSpacing: '-0.025em', lineHeight: 1.2, margin: 0, color: t.text };
}
function tileSub(t: any) {
  return { fontSize: 17, color: t.text2, marginTop: 12, lineHeight: 1.5 };
}
function tileHeadSmall(t: any) {
  return { fontSize: 19, fontWeight: 600, letterSpacing: '-0.02em', margin: 0, color: t.text, lineHeight: 1.25 };
}
function tileSubSmall(t: any) {
  return { fontSize: 14, color: t.text2, marginTop: 10, lineHeight: 1.5 };
}
function inlineLink(t: any) {
  return { color: t.accent, fontSize: 13, fontWeight: 600, fontFamily: FONT_MONO, textDecoration: 'none' };
}
function primaryCta(t: any) {
  return {
    padding: '14px 22px', fontSize: 15, fontWeight: 600,
    borderRadius: 8, border: 'none',
    background: t.accent, color: t.bg,
    cursor: 'pointer', textDecoration: 'none',
    display: 'inline-flex', alignItems: 'center', gap: 8,
    letterSpacing: '-0.01em',
  };
}
function secondaryCta(t: any) {
  return {
    padding: '14px 22px', fontSize: 15, fontWeight: 500,
    borderRadius: 8, border: `1px solid ${t.border}`,
    background: 'transparent', color: t.text,
    cursor: 'pointer', textDecoration: 'none',
    display: 'inline-flex', alignItems: 'center', gap: 8,
  };
}
