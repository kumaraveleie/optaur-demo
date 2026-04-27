import { Nav } from '../components/nav';
import { Footer } from '../components/footer';
import { ComingSoon } from '../components/coming-soon';

export const metadata = { title: 'Option Chain · Optaur' };

export default function Page() {
  return (
    <>
      <Nav />
      <ComingSoon
        eyebrow="LIVE OPTION CHAIN"
        title="NIFTY · BANKNIFTY · stocks. Live."
        description="Strike-by-strike calls and puts with IV, OI, volume, and recomputed Greeks via Black-Scholes. NSE chain with 15-minute delay."
      />
      <Footer />
    </>
  );
}
