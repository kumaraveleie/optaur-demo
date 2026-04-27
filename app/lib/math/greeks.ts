/**
 * Analytical Greeks for European options under Black-Scholes-Merton.
 *
 * Theta is normalized to "per calendar day" (year-theta / 365) — industry convention.
 * Vega is per 1% IV change (year-vega / 100).
 * Rho is per 1% interest rate change (year-rho / 100).
 */

import { BSInputs, d1, d2 } from './black-scholes';
import { cumulativeNormal, pdfNormal } from './normal-dist';

export type GreeksOutput = {
  delta: number;
  gamma: number;
  theta: number; // per day
  vega: number;  // per 1% IV change
  rho: number;   // per 1% rate change
};

export function greeks(opts: BSInputs): GreeksOutput {
  const { type, S, K, T, r, sigma, q = 0 } = opts;
  if (T <= 0) {
    // At expiry, all Greeks except delta collapse
    const inTheMoney = type === 'call' ? S > K : K > S;
    return { delta: inTheMoney ? (type === 'call' ? 1 : -1) : 0, gamma: 0, theta: 0, vega: 0, rho: 0 };
  }

  const D1 = d1(opts);
  const D2 = d2(opts);
  const phiD1 = pdfNormal(D1);
  const sqrtT = Math.sqrt(T);

  // Delta
  const delta = type === 'call'
    ? Math.exp(-q * T) * cumulativeNormal(D1)
    : Math.exp(-q * T) * (cumulativeNormal(D1) - 1);

  // Gamma (same for call and put)
  const gamma = (Math.exp(-q * T) * phiD1) / (S * sigma * sqrtT);

  // Theta (year)
  const term1 = -(S * Math.exp(-q * T) * phiD1 * sigma) / (2 * sqrtT);
  let thetaYear: number;
  if (type === 'call') {
    thetaYear = term1 - r * K * Math.exp(-r * T) * cumulativeNormal(D2)
              + q * S * Math.exp(-q * T) * cumulativeNormal(D1);
  } else {
    thetaYear = term1 + r * K * Math.exp(-r * T) * cumulativeNormal(-D2)
              - q * S * Math.exp(-q * T) * cumulativeNormal(-D1);
  }
  const theta = thetaYear / 365;

  // Vega — same for call and put. Per 1% IV change.
  const vega = (S * Math.exp(-q * T) * phiD1 * sqrtT) / 100;

  // Rho — per 1% rate change.
  const rho = type === 'call'
    ? (K * T * Math.exp(-r * T) * cumulativeNormal(D2)) / 100
    : (-K * T * Math.exp(-r * T) * cumulativeNormal(-D2)) / 100;

  return { delta, gamma, theta, vega, rho };
}
