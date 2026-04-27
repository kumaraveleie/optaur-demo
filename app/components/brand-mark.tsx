'use client';

type Props = {
  size?: number;
  color?: string;
  accent?: string;
  showWordmark?: boolean;
  fontSize?: number;
};

/**
 * Optaur brand mark — stylized "O" with neon-green spark notch.
 * The spark and ping ring pulse via CSS in globals.css (.optaur-spark / .optaur-ping).
 */
export function BrandMark({
  size = 28,
  color = 'currentColor',
  accent = '#00FF88',
  showWordmark = true,
  fontSize,
}: Props) {
  const wm = fontSize ?? Math.round(size * 0.72);
  const gap = size * 0.36;

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap }}>
      <svg
        width={size}
        height={size}
        viewBox="-32 -32 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Outer O ring */}
        <circle cx="0" cy="0" r="22" stroke={color} strokeWidth="3" fill="none" />
        {/* Spark notch in upper-right */}
        <g transform="translate(16, -16)">
          <circle r="6" fill="none" stroke={accent} strokeWidth="1.5" className="optaur-ping" />
          <circle r="4" fill={accent} className="optaur-spark" />
        </g>
      </svg>
      {showWordmark && (
        <span
          style={{
            fontFamily: 'var(--font-sans), -apple-system, "Segoe UI", system-ui, sans-serif',
            fontWeight: 700,
            fontSize: wm,
            color,
            letterSpacing: '-0.03em',
            lineHeight: 1,
          }}
        >
          Optaur
        </span>
      )}
    </div>
  );
}
