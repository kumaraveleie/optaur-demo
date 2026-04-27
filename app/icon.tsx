import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0A0A0F' }}>
        <svg width="28" height="28" viewBox="-32 -32 64 64" xmlns="http://www.w3.org/2000/svg">
          <circle cx="0" cy="0" r="22" stroke="#F0F0F4" strokeWidth="3" fill="none" />
          <g transform="translate(16, -16)">
            <circle r="6" fill="none" stroke="#00FF88" strokeWidth="1.5" opacity="0.6" />
            <circle r="4" fill="#00FF88" />
          </g>
        </svg>
      </div>
    ),
    size
  );
}
