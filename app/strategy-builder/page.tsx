import type { Metadata } from 'next';
import { Nav } from '../components/nav';
import { Footer } from '../components/footer';
import { StrategyBuilder } from '../components/strategy-builder';

export const metadata: Metadata = {
  title: 'Strategy Builder · Optaur',
  description: 'Build options strategies leg by leg. Live payoff diagrams, max profit/loss, breakevens, net Greeks — all updated in real time.',
};

type Props = { searchParams?: { strategy?: string } };

export default function Page({ searchParams }: Props) {
  const initial = searchParams?.strategy || 'bull-call-spread';
  return (
    <>
      <Nav />
      <StrategyBuilder initialStrategy={initial} />
      <Footer />
    </>
  );
}
