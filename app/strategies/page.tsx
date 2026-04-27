import { Nav } from '../components/nav';
import { Footer } from '../components/footer';
import { ComingSoon } from '../components/coming-soon';

export const metadata = { title: 'Strategy Library · Optaur' };

export default function Page() {
  return (
    <>
      <Nav />
      <ComingSoon
        eyebrow="STRATEGY LIBRARY"
        title="12 strategies. One click to visualize."
        description="Long Call · Long Put · Bull Call Spread · Bear Put Spread · Long Straddle · Long Strangle · Iron Condor · Iron Butterfly · Calendar · Diagonal · Covered Call · Protective Put."
      />
      <Footer />
    </>
  );
}
