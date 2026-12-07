/*
 * The Payment Relief Check (lead magnet 03): the math, kept pure so
 * scripts/test-payment-relief.ts can check it. Every constant comes from
 * leadMagnetConfig.
 */
import { leadMagnetConfig } from './config';

export const MAGNET_ID = 'payment-relief-check';

const { rates, paymentRelief: cfg } = leadMagnetConfig;

export type Frequency = keyof typeof cfg.monthlyFactor;
export const FREQUENCIES: { value: Frequency; label: string }[] = [
  { value: 'daily', label: 'Daily (business days)' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Every two weeks' },
  { value: 'monthly', label: 'Monthly' }
];

export const DEBT_TYPES = [
  { value: 'mca', label: 'Merchant cash advance' },
  { value: 'short-term', label: 'Short-term loan' },
  { value: 'other', label: 'Other' }
] as const;
export type DebtType = (typeof DEBT_TYPES)[number]['value'];

export type DebtRow = { name: string; type: DebtType; balance: number; payment: number; frequency: Frequency };

export type Severity = 'manageable' | 'heavy' | 'critical';
export const SEVERITY: Record<Severity, string> = {
  manageable: 'Manageable',
  heavy: 'Heavy',
  critical: 'Critical'
};

export const toMonthly = (payment: number, f: Frequency) => payment * cfg.monthlyFactor[f];

/* Standard amortized monthly payment. */
export function amortizedMonthly(balance: number, annualRate: number, years: number): number {
  const i = annualRate / 12;
  const n = years * 12;
  return i === 0 ? balance / n : (balance * i) / (1 - (1 + i) ** -n);
}

export function severityOf(pctOfRevenue: number): Severity {
  return pctOfRevenue >= cfg.criticalPct ? 'critical' : pctOfRevenue >= cfg.heavyPct ? 'heavy' : 'manageable';
}

export function paymentRelief(monthlyRevenue: number, rows: DebtRow[]) {
  const totalMonthly = rows.reduce((s, r) => s + toMonthly(r.payment, r.frequency), 0);
  const totalBalance = rows.reduce((s, r) => s + r.balance, 0);
  const pctOfRevenue = totalMonthly / monthlyRevenue;
  const illustrativeMonthly = amortizedMonthly(totalBalance, rates.consolidationRate, rates.sbaTermYears);
  const monthlyDifference = totalMonthly - illustrativeMonthly;
  return {
    totalMonthly,
    totalBalance,
    pctOfRevenue,
    severity: severityOf(pctOfRevenue),
    illustrativeMonthly,
    monthlyDifference,
    annualDifference: monthlyDifference * 12,
    /* Rare, but then we show no savings at all. */
    hasSavings: monthlyDifference > 0
  };
}

export const ASSUMPTIONS = `Illustrated as your total balance spread over ${rates.sbaTermYears} years at about ${(rates.consolidationRate * 100).toFixed(1)}%.`;

/* Required with every comparison, on the page and in the PDF (handoff 03). */
export const CAVEAT =
  'Illustrative only. Whether consolidation is possible depends on your business’s eligibility, the lender, and program rules. Many owners do qualify for better structures — let’s find out if you do.';

export const NO_SAVINGS = 'Your current structure may already be reasonable — but let’s confirm.';
