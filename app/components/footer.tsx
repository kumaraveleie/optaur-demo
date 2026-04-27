'use client';

import { useTheme } from './theme';
import { BrandMark } from './brand-mark';

const FONT_MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

export function Footer() {
  const { t } = useTheme();
  const cols = [
    { title: 'Product', items: ['Option Chain', 'Strategy Builder', 'Strategies', 'Greeks', 'Signals'] },
    { title: 'Resources', items: ['How it works', 'Black-Scholes 101', 'Greeks guide', 'FAQ'] },
    { title: 'Company', items: ['About', 'Blog', 'Contact'] },
    { title: 'Legal', items: ['Privacy', 'Terms', 'Disclaimer'] },
  ];
  return (
    <footer
      style={{
        background: t.surface,
        borderTop: `1px solid ${t.border}`,
        padding: '64px clamp(20px, 5vw, 64px) 32px',
        marginTop: 80,
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div
          className="optaur-footer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1.4fr repeat(4, 1fr)',
            gap: 32,
          }}
        >
          <div>
            <BrandMark size={28} color={t.text} accent={t.accent} />
            <p style={{ fontSize: 14, color: t.text2, marginTop: 16, maxWidth: 280, lineHeight: 1.5 }}>
              The Greeks don&apos;t blink. Real Black-Scholes pricing, full options Greeks, AI-driven signals.
            </p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <div
                style={{
                  fontSize: 12,
                  color: t.text3,
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  marginBottom: 14,
                  fontFamily: FONT_MONO,
                }}
              >
                {c.title}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {c.items.map((i) => (
                  <a key={i} style={{ fontSize: 14, color: t.text2, cursor: 'pointer' }}>
                    {i}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* SEBI disclaimer */}
        <div
          style={{
            marginTop: 48,
            paddingTop: 24,
            borderTop: `1px solid ${t.border}`,
            fontSize: 12,
            color: t.text3,
            lineHeight: 1.6,
          }}
        >
          <strong style={{ color: t.text2 }}>Disclaimer:</strong> Optaur is an educational tool. Information shown is
          for analysis purposes only and is not investment advice. Options trading involves substantial risk of loss.
          Consult a SEBI-registered investment advisor before making any trading decision. Market data is delayed by
          approximately 15 minutes. Cohort.ai is a fictional brand for spec-demo purposes.
        </div>

        <div
          style={{
            marginTop: 24,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 12.5,
            color: t.text3,
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <span>© 2026 Optaur · Spec demo · All rights reserved.</span>
          <div style={{ display: 'flex', gap: 14 }}>
            <a style={{ color: t.text3, cursor: 'pointer' }}>LinkedIn</a>
            <a style={{ color: t.text3, cursor: 'pointer' }}>Twitter</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
