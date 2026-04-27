/**
 * 12 pre-built option strategies. Each provides default legs as a function of
 * spot, strike spacing, and a "premium oracle" (we use Black-Scholes for sane defaults).
 */

import { bsPrice } from '../math/black-scholes';
import { Leg } from '../math/payoff';

export type StrategyTag = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type StrategyOutlook = 'bullish' | 'bearish' | 'neutral' | 'volatility';

export type StrategyTemplate = {
  id: string;
  name: string;
  short: string;            // 1-line description
  tag: StrategyTag;
  outlook: StrategyOutlook;
  description: string;      // longer explanation
  // Build legs given current spot and a step size for strikes
  build: (spot: number, step: number, opts: BuildOpts) => Leg[];
};

type BuildOpts = {
  daysToExpiry: number;
  iv: number;       // annualized, e.g. 0.15 for 15%
  rate: number;     // annualized, e.g. 0.07 for 7%
  lotSize: number;  // 50 for NIFTY
};

// Helper: round strike to nearest valid strike (multiple of step)
const roundStrike = (price: number, step: number) => Math.round(price / step) * step;

// Helper: estimate fair premium via Black-Scholes
const fairPrice = (type: 'call' | 'put', spot: number, strike: number, opts: BuildOpts) => {
  const T = Math.max(0.001, opts.daysToExpiry / 365);
  return Math.max(0.5, Math.round(bsPrice({
    type, S: spot, K: strike, T, r: opts.rate, sigma: opts.iv,
  }) * 20) / 20); // round to nearest 0.05
};

export const STRATEGIES: StrategyTemplate[] = [
  {
    id: 'long-call',
    name: 'Long Call',
    short: 'Bullish · Limited risk',
    tag: 'BEGINNER',
    outlook: 'bullish',
    description: 'Buy a call. Profit if spot rises above strike + premium. Max loss is the premium paid.',
    build: (spot, step, opts) => {
      const K = roundStrike(spot, step);
      return [{ type: 'call', action: 'buy', strike: K, premium: fairPrice('call', spot, K, opts), quantity: 1, lotSize: opts.lotSize }];
    },
  },
  {
    id: 'long-put',
    name: 'Long Put',
    short: 'Bearish · Limited risk',
    tag: 'BEGINNER',
    outlook: 'bearish',
    description: 'Buy a put. Profit if spot falls below strike − premium. Max loss is the premium paid.',
    build: (spot, step, opts) => {
      const K = roundStrike(spot, step);
      return [{ type: 'put', action: 'buy', strike: K, premium: fairPrice('put', spot, K, opts), quantity: 1, lotSize: opts.lotSize }];
    },
  },
  {
    id: 'covered-call',
    name: 'Covered Call',
    short: 'Income · On long stock',
    tag: 'BEGINNER',
    outlook: 'neutral',
    description: 'Sell an out-of-the-money call against shares you already own. Generates income; caps upside.',
    build: (spot, step, opts) => {
      const K = roundStrike(spot * 1.03, step);
      return [{ type: 'call', action: 'sell', strike: K, premium: fairPrice('call', spot, K, opts), quantity: 1, lotSize: opts.lotSize }];
    },
  },
  {
    id: 'protective-put',
    name: 'Protective Put',
    short: 'Insurance · On long stock',
    tag: 'BEGINNER',
    outlook: 'bullish',
    description: 'Buy a put as insurance on long stock. Floors your downside at strike minus premium.',
    build: (spot, step, opts) => {
      const K = roundStrike(spot * 0.97, step);
      return [{ type: 'put', action: 'buy', strike: K, premium: fairPrice('put', spot, K, opts), quantity: 1, lotSize: opts.lotSize }];
    },
  },
  {
    id: 'bull-call-spread',
    name: 'Bull Call Spread',
    short: 'Bullish · Defined risk/reward',
    tag: 'INTERMEDIATE',
    outlook: 'bullish',
    description: 'Buy ATM call, sell OTM call. Cheaper than naked long call; caps both risk and reward.',
    build: (spot, step, opts) => {
      const K1 = roundStrike(spot, step);
      const K2 = roundStrike(spot * 1.03, step);
      return [
        { type: 'call', action: 'buy', strike: K1, premium: fairPrice('call', spot, K1, opts), quantity: 1, lotSize: opts.lotSize },
        { type: 'call', action: 'sell', strike: K2, premium: fairPrice('call', spot, K2, opts), quantity: 1, lotSize: opts.lotSize },
      ];
    },
  },
  {
    id: 'bear-put-spread',
    name: 'Bear Put Spread',
    short: 'Bearish · Defined risk/reward',
    tag: 'INTERMEDIATE',
    outlook: 'bearish',
    description: 'Buy ATM put, sell OTM put. Cheaper than naked long put; caps both risk and reward.',
    build: (spot, step, opts) => {
      const K1 = roundStrike(spot, step);
      const K2 = roundStrike(spot * 0.97, step);
      return [
        { type: 'put', action: 'buy', strike: K1, premium: fairPrice('put', spot, K1, opts), quantity: 1, lotSize: opts.lotSize },
        { type: 'put', action: 'sell', strike: K2, premium: fairPrice('put', spot, K2, opts), quantity: 1, lotSize: opts.lotSize },
      ];
    },
  },
  {
    id: 'long-straddle',
    name: 'Long Straddle',
    short: 'Volatility · Direction-neutral',
    tag: 'INTERMEDIATE',
    outlook: 'volatility',
    description: 'Buy ATM call AND ATM put. Profits from large moves in either direction. Loses if spot stays put.',
    build: (spot, step, opts) => {
      const K = roundStrike(spot, step);
      return [
        { type: 'call', action: 'buy', strike: K, premium: fairPrice('call', spot, K, opts), quantity: 1, lotSize: opts.lotSize },
        { type: 'put', action: 'buy', strike: K, premium: fairPrice('put', spot, K, opts), quantity: 1, lotSize: opts.lotSize },
      ];
    },
  },
  {
    id: 'long-strangle',
    name: 'Long Strangle',
    short: 'Volatility · Cheaper than straddle',
    tag: 'INTERMEDIATE',
    outlook: 'volatility',
    description: 'Buy OTM call AND OTM put. Cheaper than straddle, needs bigger move to profit.',
    build: (spot, step, opts) => {
      const Kc = roundStrike(spot * 1.025, step);
      const Kp = roundStrike(spot * 0.975, step);
      return [
        { type: 'call', action: 'buy', strike: Kc, premium: fairPrice('call', spot, Kc, opts), quantity: 1, lotSize: opts.lotSize },
        { type: 'put', action: 'buy', strike: Kp, premium: fairPrice('put', spot, Kp, opts), quantity: 1, lotSize: opts.lotSize },
      ];
    },
  },
  {
    id: 'iron-condor',
    name: 'Iron Condor',
    short: 'Range-bound · Income strategy',
    tag: 'ADVANCED',
    outlook: 'neutral',
    description: 'Sell OTM call + OTM put, buy further-OTM call + put as wings. Profit if spot stays in range.',
    build: (spot, step, opts) => {
      const sCall = roundStrike(spot * 1.025, step);
      const lCall = roundStrike(spot * 1.05, step);
      const sPut = roundStrike(spot * 0.975, step);
      const lPut = roundStrike(spot * 0.95, step);
      return [
        { type: 'put', action: 'buy', strike: lPut, premium: fairPrice('put', spot, lPut, opts), quantity: 1, lotSize: opts.lotSize },
        { type: 'put', action: 'sell', strike: sPut, premium: fairPrice('put', spot, sPut, opts), quantity: 1, lotSize: opts.lotSize },
        { type: 'call', action: 'sell', strike: sCall, premium: fairPrice('call', spot, sCall, opts), quantity: 1, lotSize: opts.lotSize },
        { type: 'call', action: 'buy', strike: lCall, premium: fairPrice('call', spot, lCall, opts), quantity: 1, lotSize: opts.lotSize },
      ];
    },
  },
  {
    id: 'iron-butterfly',
    name: 'Iron Butterfly',
    short: 'Tight range · High premium',
    tag: 'ADVANCED',
    outlook: 'neutral',
    description: 'Sell ATM straddle + buy OTM call & put as wings. Max profit if spot lands exactly at strike.',
    build: (spot, step, opts) => {
      const K = roundStrike(spot, step);
      const lCall = roundStrike(spot * 1.04, step);
      const lPut = roundStrike(spot * 0.96, step);
      return [
        { type: 'put', action: 'buy', strike: lPut, premium: fairPrice('put', spot, lPut, opts), quantity: 1, lotSize: opts.lotSize },
        { type: 'put', action: 'sell', strike: K, premium: fairPrice('put', spot, K, opts), quantity: 1, lotSize: opts.lotSize },
        { type: 'call', action: 'sell', strike: K, premium: fairPrice('call', spot, K, opts), quantity: 1, lotSize: opts.lotSize },
        { type: 'call', action: 'buy', strike: lCall, premium: fairPrice('call', spot, lCall, opts), quantity: 1, lotSize: opts.lotSize },
      ];
    },
  },
  {
    id: 'calendar-spread',
    name: 'Calendar Spread',
    short: 'Time decay · Same strike',
    tag: 'ADVANCED',
    outlook: 'neutral',
    description: 'Sell short-dated option, buy longer-dated option at same strike. Profits from front-month decay.',
    build: (spot, step, opts) => {
      const K = roundStrike(spot, step);
      // We approximate by using slightly different premiums
      return [
        { type: 'call', action: 'sell', strike: K, premium: fairPrice('call', spot, K, opts), quantity: 1, lotSize: opts.lotSize },
        { type: 'call', action: 'buy', strike: K, premium: fairPrice('call', spot, K, { ...opts, daysToExpiry: opts.daysToExpiry + 30 }), quantity: 1, lotSize: opts.lotSize },
      ];
    },
  },
  {
    id: 'diagonal-spread',
    name: 'Diagonal Spread',
    short: 'Time + direction',
    tag: 'ADVANCED',
    outlook: 'bullish',
    description: 'Sell near-term OTM call, buy long-term ATM call. Combines time decay + bullish direction.',
    build: (spot, step, opts) => {
      const Kshort = roundStrike(spot * 1.025, step);
      const Klong = roundStrike(spot, step);
      return [
        { type: 'call', action: 'sell', strike: Kshort, premium: fairPrice('call', spot, Kshort, opts), quantity: 1, lotSize: opts.lotSize },
        { type: 'call', action: 'buy', strike: Klong, premium: fairPrice('call', spot, Klong, { ...opts, daysToExpiry: opts.daysToExpiry + 30 }), quantity: 1, lotSize: opts.lotSize },
      ];
    },
  },
];

export function getStrategy(id: string): StrategyTemplate | undefined {
  return STRATEGIES.find(s => s.id === id);
}
