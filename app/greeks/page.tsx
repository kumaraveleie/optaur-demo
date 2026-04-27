import { Metadata } from 'next';
import { Nav } from '../components/nav';
import { Footer } from '../components/footer';
import { GreeksCalculator } from '../components/greeks-calculator';

export const metadata: Metadata = {
  title: 'Greeks Calculator · Optaur',
  description: 'Black-Scholes pricing with full options Greeks (Delta, Gamma, Theta, Vega, Rho). Free educational tool.',
};

export default function GreeksPage() {
  return (
    <>
      <Nav />
      <GreeksCalculator />
      <Footer />
    </>
  );
}
