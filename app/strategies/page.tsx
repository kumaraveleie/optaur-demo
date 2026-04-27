import type { Metadata } from 'next';
import { Nav } from '../components/nav';
import { Footer } from '../components/footer';
import { StrategyLibrary } from '../components/strategy-library';

export const metadata: Metadata = {
  title: 'Strategy Library · Optaur',
  description: '12 pre-built options strategies — Long Call, Iron Condor, Iron Butterfly, Calendar, and more. Click any to load into the builder.',
};

export default function Page() {
  return (
    <>
      <Nav />
      <StrategyLibrary />
      <Footer />
    </>
  );
}
