import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from './components/theme';
import './globals.css';

const inter = Inter({ variable: '--font-sans', subsets: ['latin'], display: 'swap' });
const jetMono = JetBrains_Mono({ variable: '--font-mono', subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://optaur-demo.vercel.app'),
  title: 'Optaur — The Greeks don\u2019t blink',
  description:
    'Real Black-Scholes pricing, full options Greeks, 12 pre-built strategies, and AI-driven buy/sell signals. For traders who let the math decide, not the gut.',
  keywords: ['options trading', 'Black-Scholes', 'Greeks', 'options strategies', 'NIFTY options', 'trading platform', 'India'],
  authors: [{ name: 'Optaur' }],
  openGraph: {
    title: 'Optaur — The Greeks don\u2019t blink',
    description: 'Real Black-Scholes pricing, full options Greeks, 12 pre-built strategies, and AI-driven signals.',
    url: 'https://optaur-demo.vercel.app',
    siteName: 'Optaur',
    type: 'website',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Optaur — The Greeks don\u2019t blink',
    description: 'Math-driven options trading. 12 strategies, real Greeks, signal engine.',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0A0A0F',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ldJson = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Optaur',
    applicationCategory: 'FinanceApplication',
    description: 'Options trading platform with Black-Scholes pricing, Greeks, strategy builder, and signal engine.',
    operatingSystem: 'Web',
  };
  return (
    <html lang="en" className={`${inter.variable} ${jetMono.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ldJson) }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
