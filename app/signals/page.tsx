import type { Metadata } from 'next';
import { Nav } from '../components/nav';
import { Footer } from '../components/footer';
import { SignalsPageClient } from '../components/signals-page-client';

export const metadata: Metadata = {
  title: 'Buy/Sell Signals · Optaur',
  description: 'Algorithmic BUY/SELL/HOLD signals with full reasoning across 6 indicators — RSI, MACD, SMA-50, Bollinger, P/E vs sector, EPS growth.',
};

export default function Page() {
  return (
    <>
      <Nav />
      <SignalsPageClient />
      <Footer />
    </>
  );
}
