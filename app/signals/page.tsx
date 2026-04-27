import { Nav } from '../components/nav';
import { Footer } from '../components/footer';
import { ComingSoon } from '../components/coming-soon';

export const metadata = { title: 'Buy/Sell Signals · Optaur' };

export default function Page() {
  return (
    <>
      <Nav />
      <ComingSoon
        eyebrow="BUY / SELL SIGNALS"
        title="Math says BUY. Here's why."
        description="Pick any NIFTY 50 stock, get a BUY/SELL/HOLD with confidence score. Six indicators (RSI, MACD, SMA-50, P/E, EPS growth, Bollinger) with full reasoning. No black box."
      />
      <Footer />
    </>
  );
}
