'use client';

import Link from 'next/link';
import { useTheme } from './theme';

const FONT_MONO = 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace';

export function ComingSoon({
  title,
  eyebrow,
  description,
  available = '/greeks',
  availableLabel = 'Try the Greeks calculator',
}: {
  title: string;
  eyebrow: string;
  description: string;
  available?: string;
  availableLabel?: string;
}) {
  const { t } = useTheme();
  return (
    <main style={{ background: t.bg, color: t.text, minHeight: '70vh' }}>
      <section style={{ padding: '120px clamp(20px, 5vw, 64px) 64px' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center' }}>
          <div style={{
            fontSize: 12, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase',
            color: t.accent, marginBottom: 18, fontFamily: FONT_MONO,
          }}>
            {eyebrow}
          </div>
          <h1 style={{
            fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 700,
            letterSpacing: '-0.035em', lineHeight: 1.05, margin: 0, color: t.text,
          }}>
            {title}
          </h1>
          <p style={{ fontSize: 18, color: t.text2, marginTop: 18, lineHeight: 1.55 }}>
            {description}
          </p>

          {/* Status pill */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 16px',
            borderRadius: 99, background: t.accentSoft, border: `1px solid ${t.accent}33`,
            marginTop: 36, fontFamily: FONT_MONO, fontSize: 12, color: t.accent, letterSpacing: '0.04em',
          }}>
            <span className="optaur-spark" style={{ width: 8, height: 8, borderRadius: 99, background: t.accent }} />
            SHIPPING IN SPRINT 2 · BACKEND MATH ALREADY BUILT
          </div>

          <div style={{ marginTop: 40 }}>
            <Link href={available} style={{
              padding: '14px 22px', fontSize: 15, fontWeight: 600,
              borderRadius: 8, background: t.accent, color: t.bg,
              textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8,
              letterSpacing: '-0.01em',
            }}>
              {availableLabel} →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
