/**
 * Standard normal distribution helpers.
 * Pure JS, no dependencies. Used by Black-Scholes pricing and Greeks.
 */

/** PDF of standard normal: φ(x) = (1/√(2π)) * e^(-x²/2) */
export function pdfNormal(x: number): number {
  return Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);
}

/**
 * CDF of standard normal: N(x).
 * Abramowitz & Stegun 7.1.26 approximation, ~7.5e-8 accuracy.
 */
export function cumulativeNormal(x: number): number {
  // Save the sign of x
  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x) / Math.sqrt(2);

  // Coefficients
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const t = 1 / (1 + p * absX);
  const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);

  return 0.5 * (1 + sign * y);
}
