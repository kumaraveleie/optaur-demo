import { Nav } from '../components/nav';
import { Footer } from '../components/footer';
import { ComingSoon } from '../components/coming-soon';

export const metadata = { title: 'Strategy Builder · Optaur' };

export default function Page() {
  return (
    <>
      <Nav />
      <ComingSoon
        eyebrow="STRATEGY BUILDER"
        title="Drag a strike. Watch the payoff redraw."
        description="Pick a strategy template or build legs from scratch. Live payoff diagrams, max profit, max loss, breakevens, probability of profit. Net Greeks update in real time."
      />
      <Footer />
    </>
  );
}
