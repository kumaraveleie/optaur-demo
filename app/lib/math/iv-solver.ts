/**
 * Implied Volatility solver — given a market price, find the σ that makes
 * Black-Scholes match it. Uses Newton-Raphson with bisection fallback.
 */

import { BSInputs, bsPrice } from './black-scholes';
import { greeks } from './greeks';

export function impliedVolatility(opts: {
  type: 'call' | 'put';
  S: number;
  K: number;
  T: number;
  r: number;
  q?: number;
  marketPrice: number;
  initialGuess?: number;
  tolerance?: number;
  maxIter?: number;
}): number {
  const { marketPrice, initialGuess = 0.20, tolerance = 1e-5, maxIter = 50 } = opts;
  const baseInputs = { type: opts.type, S: opts.S, K: opts.K, T: opts.T, r: opts.r, q: opts.q ?? 0 };

  let sigma = initialGuess;

  // Newton-Raphson with vega
  for (let i = 0; i < maxIter; i++) {
    const inputs: BSInputs = { ...baseInputs, sigma };
    const price = bsPrice(inputs);
    const diff = price - marketPrice;
    if (Math.abs(diff) < tolerance) return sigma;

    const { vega } = greeks(inputs);
    // vega is per 1% IV — scale back to per-1.0
    const vegaPer1 = vega * 100;
    if (vegaPer1 < 1e-10) break; // can't continue with Newton

    sigma = sigma - diff / vegaPer1;
    if (sigma <= 0) sigma = 0.01;     // keep it positive
    if (sigma > 5) sigma = 5;          // clamp at 500% IV
  }

  // Fallback: bisection
  let lo = 0.01, hi = 5;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    const price = bsPrice({ ...baseInputs, sigma: mid });
    if (Math.abs(price - marketPrice) < tolerance) return mid;
    if (price < marketPrice) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
