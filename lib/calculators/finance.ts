// Shared arithmetic for Tools of the Trade.
// Pure functions only: same inputs, same outputs, no network, no dates, no randomness.

/** Level monthly payment of principal and interest on a fully amortizing loan. */
export function monthlyPayment(principal: number, annualRatePct: number, termYears: number): number {
  if (principal <= 0 || termYears <= 0) return 0;
  const n = Math.round(termYears * 12);
  const r = annualRatePct / 100 / 12;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

/** Percent of an amount, with the percent given as a whole number (1.5 means 1.5%). */
export function pct(amount: number, percent: number): number {
  return (amount * percent) / 100;
}

/** Guards a ratio against a zero denominator. Returns null when it cannot be computed. */
export function ratio(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : numerator / denominator;
}

/** Treats empty, negative-zero or non-finite input as zero so a half-typed field never breaks a result. */
export function clean(value: number | undefined): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}
