/*
 * Borrowing power for /dscr-calculator's gated report (handoff 02).
 *
 * The 1.25x target and the DSCR bands live ONLY here and in the gated report
 * (decided by the human): the free result on /dscr-calculator stays plain
 * DSCR, no thresholds (lib/dscr/calc.ts). Every number comes from config.
 * Checked by: npx tsx scripts/test-borrowing-power.ts
 */
import { leadMagnetConfig } from './config';
import type { Priority } from './lead';

const { rates, dscr: D } = leadMagnetConfig;

/* Present value of a level monthly payment stream: what a loan with that
   payment, rate and term is worth today. */
export function presentValue(monthly: number, annualRate: number, years: number): number {
  const i = annualRate / 12;
  const n = years * 12;
  return i === 0 ? monthly * n : (monthly * (1 - (1 + i) ** -n)) / i;
}

export type BpTier = 'strong' | 'in-range' | 'below' | 'under-1' | 'no-debt';

const round5k = (n: number) => Math.floor(n / 5000) * 5000;

export function borrowingPower(ebitda: number, currentAnnualDS: number) {
  const dscr = currentAnnualDS > 0 ? ebitda / currentAnnualDS : null;
  const maxAnnualDS = ebitda / D.targetLenderDSCR;
  const availableAnnual = maxAnnualDS - currentAnnualDS;
  const monthlyCapacity = availableAnnual / 12;
  const raw = availableAnnual > 0 ? round5k(presentValue(monthlyCapacity, rates.sbaTermRate, rates.sbaTermYears)) : 0;
  /* Under $5,000 rounds to nothing: no number rather than "roughly $0". */
  const amount = raw > 0 ? raw : null;
  const range = amount ? { low: round5k(amount * 0.9), high: round5k(amount * 1.1) } : null;

  const tier: BpTier =
    dscr === null ? 'no-debt' : dscr >= D.strongDSCR ? 'strong' : dscr >= D.targetLenderDSCR ? 'in-range' : dscr >= 1 ? 'below' : 'under-1';
  const overLeveraged = amount === null && currentAnnualDS > 0;
  const priority: Priority = amount !== null && amount >= 100_000 && tier !== 'below' && tier !== 'under-1' ? 'hot' : 'warm';

  return { dscr, maxAnnualDS, availableAnnual, monthlyCapacity, amount, range, tier, overLeveraged, priority };
}

export const BANDS: Record<BpTier, string> = {
  'under-1': 'Your cash flow doesn’t currently cover your debt payments.',
  below: 'Below what most lenders look for.',
  'in-range': 'In the range lenders commonly look for.',
  strong: 'Strong. Lenders will like this.',
  'no-debt': 'No existing debt service.'
};

export const OVER_LEVERAGED =
  'Right now your cash flow is fully committed to existing payments. That’s useful to know before you apply — and there may be ways to restructure. Let’s talk.';
export const NO_EARNINGS =
  'Based on these figures, the business isn’t showing the earnings to support new payments yet. That’s useful to know before you apply. Let’s talk it through.';

export const ASSUMPTIONS = `Based on a ${rates.sbaTermYears}-year term at ~${(rates.sbaTermRate * 100).toFixed(1)}% and a ${D.targetLenderDSCR.toFixed(2)}x coverage target.`;
