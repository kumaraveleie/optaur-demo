import type { Metadata } from 'next';
import { Nav } from '../components/nav';
import { Footer } from '../components/footer';
import { OptionChainTable } from '../components/option-chain-table';

export const metadata: Metadata = {
  title: 'Option Chain · Optaur',
  description: 'Live NIFTY, BANKNIFTY, FINNIFTY, and stock option chains with Black-Scholes Greeks recomputed live.',
};

export default function Page() {
  return (
    <>
      <Nav />
      <OptionChainTable />
      <Footer />
    </>
  );
}
