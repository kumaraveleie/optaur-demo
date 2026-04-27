/**
 * Black-Scholes-Merton pricing for European call and put options.
 * Includes optional continuous dividend yield (q).
 *
 * d1 = (ln(S/K) + (r - q + σ²/2)·T) / (σ·√T)
 * d2 = d1 - σ·√T
 * Call = S·e^(-q·T)·N(d1) - K·e^(-r·T)·N(d2)
 * Put  = K·e^(-r·T)·N(-d2) - S·e^(-q·T)·N(-d1)
 *
 * Verified against Hull, "Options Futures and Other Derivatives" textbook examples.
 */

import { cumulativeNormal } from './normal-dist';

export type BSInputs = {
  type: 'call' | 'put';
  S: number;     // spot
  K: number;     // strike
  T: number;     // years to expiry (e.g. 14/365 for 14-day option)
  r: number;     // risk-free rate (annualized, decimal — 0.07 = 7%)
  sigma: number; // volatility (annualized, decimal — 0.20 = 20%)
  q?: number;    // dividend yield (annualized, decimal — default 0)
};

export function d1(opts: BSInputs): number {
  const { S, K, T, r, sigma, q = 0 } = opts;
  return (Math.log(S / K) + (r - q + (sigma * sigma) / 2) * T) / (sigma * Math.sqrt(T));
}

export function d2(opts: BSInputs): number {
  const { sigma, T } = opts;
  return d1(opts) - sigma * Math.sqrt(T);
}

export function bsPrice(opts: BSInputs): number {
  const { type, S, K, T, r, q = 0 } = opts;
  // Edge case: at or after expiry → intrinsic only
  if (T <= 0) {
    return type === 'call' ? Math.max(0, S - K) : Math.max(0, K - S);
  }
  const D1 = d1(opts);
  const D2 = d2(opts);
  if (type === 'call') {
    return S * Math.exp(-q * T) * cumulativeNormal(D1) - K * Math.exp(-r * T) * cumulativeNormal(D2);
  } else {
    return K * Math.exp(-r * T) * cumulativeNormal(-D2) - S * Math.exp(-q * T) * cumulativeNormal(-D1);
  }
}

/** Intrinsic value of the option at current spot. */
export function intrinsicValue(opts: { type: 'call' | 'put'; S: number; K: number }): number {
  return opts.type === 'call' ? Math.max(0, opts.S - opts.K) : Math.max(0, opts.K - opts.S);
}
