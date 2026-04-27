/**
 * Strategy payoff math.
 * Computes P/L curve at expiration for any combination of option legs,
 * plus key metrics: max profit, max loss, breakeven points, risk-reward.
 *
 * Pure JS, no dependencies. Used by strategy builder + library.
 */

export type Leg = {
  type: 'call' | 'put';
  action: 'buy' | 'sell';
  strike: number;
  premium: number;       // per-share premium paid (buy) or received (sell)
  quantity: number;      // number of contracts
  lotSize: number;       // shares per contract (NIFTY = 50, BANKNIFTY = 15, stocks vary)
};

export type PayoffPoint = {
  spot: number;
  pnl: number;
};

export type PayoffMetrics = {
  maxProfit: number;
  maxLoss: number;
  breakevenPoints: number[];
  riskRewardRatio: number | null;  // null if undefined (e.g., max profit infinite)
  netPremium: number;              // total premium paid (positive = debit, negative = credit)
};

/** P/L for a single leg at expiration, given a spot price. */
export function legPayoff(leg: Leg, spotAtExpiry: number): number {
  const intrinsic = leg.type === 'call'
    ? Math.max(0, spotAtExpiry - leg.strike)
    : Math.max(0, leg.strike - spotAtExpiry);
  const direction = leg.action === 'buy' ? 1 : -1;
  // For buy: pay premium up front, receive intrinsic at expiry
  // For sell: receive premium up front, pay intrinsic at expiry
  const perShare = direction * (intrinsic - leg.premium);
  return perShare * leg.quantity * leg.lotSize;
}

/** Sum of all leg payoffs at a given spot. */
export function totalPayoff(legs: Leg[], spotAtExpiry: number): number {
  return legs.reduce((sum, leg) => sum + legPayoff(leg, spotAtExpiry), 0);
}

/**
 * Compute the full P/L curve across a range of spot prices.
 * Default range: ±15% around the average strike, in 1-rupee steps for NIFTY-class strikes.
 */
export function computePayoffCurve(
  legs: Leg[],
  range?: { from: number; to: number; step: number }
): PayoffPoint[] {
  let from: number, to: number, step: number;
  if (range) {
    ({ from, to, step } = range);
  } else {
    const strikes = legs.map(l => l.strike);
    const avgStrike = strikes.reduce((a, b) => a + b, 0) / strikes.length;
    from = avgStrike * 0.85;
    to = avgStrike * 1.15;
    // Sensible step: ~1/200 of the range, rounded to a clean number
    const rawStep = (to - from) / 200;
    step = rawStep < 1 ? 0.5 : rawStep < 10 ? 1 : 10;
  }

  const points: PayoffPoint[] = [];
  for (let s = from; s <= to; s += step) {
    points.push({ spot: Math.round(s * 100) / 100, pnl: totalPayoff(legs, s) });
  }
  return points;
}

/** Compute summary metrics from a payoff curve. */
export function computeMetrics(curve: PayoffPoint[], legs: Leg[]): PayoffMetrics {
  if (curve.length === 0) {
    return { maxProfit: 0, maxLoss: 0, breakevenPoints: [], riskRewardRatio: null, netPremium: 0 };
  }

  const pnls = curve.map(p => p.pnl);
  const maxProfit = Math.max(...pnls);
  const maxLoss = Math.min(...pnls);

  // Breakeven points — where PnL crosses zero
  const breakevens: number[] = [];
  for (let i = 1; i < curve.length; i++) {
    const prev = curve[i - 1].pnl;
    const curr = curve[i].pnl;
    if ((prev < 0 && curr >= 0) || (prev > 0 && curr <= 0) || prev === 0) {
      // Linear interpolation
      const ratio = prev === curr ? 0 : -prev / (curr - prev);
      const be = curve[i - 1].spot + ratio * (curve[i].spot - curve[i - 1].spot);
      breakevens.push(Math.round(be * 100) / 100);
    }
  }

  const netPremium = legs.reduce((sum, l) => {
    const sign = l.action === 'buy' ? 1 : -1;
    return sum + sign * l.premium * l.quantity * l.lotSize;
  }, 0);

  const riskRewardRatio = maxLoss < 0 && maxProfit > 0
    ? Math.round((maxProfit / Math.abs(maxLoss)) * 100) / 100
    : null;

  return {
    maxProfit: Math.round(maxProfit),
    maxLoss: Math.round(maxLoss),
    breakevenPoints: breakevens,
    riskRewardRatio,
    netPremium: Math.round(netPremium),
  };
}
