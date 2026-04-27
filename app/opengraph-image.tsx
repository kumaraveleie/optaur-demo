import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Optaur — The Greeks don\u2019t blink';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OG() {
  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%',
        background: '#0A0A0F', color: '#F0F0F4',
        padding: 80, display: 'flex', flexDirection: 'column',
        justifyContent: 'space-between',
        fontFamily: 'sans-serif', position: 'relative',
      }}>
        <div style={{
          position: 'absolute', top: 0, right: 0,
          width: 800, height: 600,
          background: 'radial-gradient(ellipse at top right, rgba(0,255,136,0.30), transparent 70%)',
        }} />
        {/* Brand mark */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, position: 'relative' }}>
          <svg width="44" height="44" viewBox="-32 -32 64 64" xmlns="http://www.w3.org/2000/svg">
            <circle cx="0" cy="0" r="22" stroke="#F0F0F4" strokeWidth="3" fill="none" />
            <g transform="translate(16, -16)">
              <circle r="6" fill="none" stroke="#00FF88" strokeWidth="1.5" opacity="0.6" />
              <circle r="4" fill="#00FF88" />
            </g>
          </svg>
          <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.03em' }}>Optaur</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.0, letterSpacing: '-0.04em', display: 'flex', flexDirection: 'column' }}>
            <span style={{ color: '#F0F0F4' }}>The Greeks</span>
            <span style={{ color: '#00FF88' }}>don&rsquo;t blink.</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 22, color: '#9CA3AF', display: 'flex' }}>
            optaur-demo.vercel.app
          </div>
        </div>
      </div>
    ),
    size
  );
}
