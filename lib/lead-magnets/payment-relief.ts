/*
 * The Payment Relief Check (lead magnet 03): the math, kept pure so
 * scripts/test-payment-relief.ts can check it. Every constant comes from
 * leadMagnetConfig.
 */
import { leadMagnetConfig } from './config';

export const MAGNET_ID = 'payment-relief-check';

const { paymentRelief: cfg } = leadMagnetConfig;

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

export const YEARS = [
  { value: 'under-2', label: 'Less than 2 years' },
  { value: '2-5', label: '2 to 5 years' },
  { value: '5-plus', label: 'More than 5 years' }
] as const;
export type Years = (typeof YEARS)[number]['value'];

export const PROFIT = [
  { value: 'yes', label: 'Yes, it showed a profit' },
  { value: 'no', label: 'No, it showed a loss or broke even' },
  { value: 'not-sure', label: 'Not sure' }
];

/* Ranges, not an exact score: easier to answer, and less to hold. */
export const CREDIT = [
  { value: '700-plus', label: '700 or higher' },
  { value: '650-699', label: '650 to 699' },
  { value: '600-649', label: '600 to 649' },
  { value: 'under-600', label: 'Under 600' },
  { value: 'not-sure', label: 'Not sure' }
];

export function paymentRelief(monthlyRevenue: number, rows: DebtRow[]) {
  const monthly = rows.map((r) => toMonthly(r.payment, r.frequency));
  const totalMonthly = monthly.reduce((s, m) => s + m, 0);
  const totalBalance = rows.reduce((s, r) => s + r.balance, 0);
  const pctOfRevenue = totalMonthly / monthlyRevenue;
  const refiLow = amortizedMonthly(totalBalance, cfg.rateLow, cfg.termYearsMax);
  const refiHigh = amortizedMonthly(totalBalance, cfg.rateHigh, cfg.termYearsMin);
  const repaid = [refiLow * cfg.termYearsMax * 12, refiHigh * cfg.termYearsMin * 12];
  /* Heaviest first; monthsLeft = how long the balance lasts at today's pace. */
  const ranked = rows
    .map((r, i) => ({ ...r, index: i, monthly: monthly[i], monthsLeft: r.balance / monthly[i] }))
    .sort((a, b) => b.monthly - a.monthly);
  return {
    totalMonthly,
    totalBalance,
    pctOfRevenue,
    severity: severityOf(pctOfRevenue),
    /* Revenue, not profit: what's left for payroll, rent, inventory and everything else. */
    leftAfterPayments: monthlyRevenue - totalMonthly,
    ranked,
    payoffMonths: Math.max(...ranked.map((r) => r.monthsLeft)),
    refiLow,
    refiHigh,
    /* Monthly relief across the rate range; never negative. */
    reliefLow: Math.max(0, totalMonthly - refiHigh),
    reliefHigh: Math.max(0, totalMonthly - refiLow),
    /* What the longer term costs in total: the honest trade-off. */
    totalRepaidLow: Math.min(...repaid),
    totalRepaidHigh: Math.max(...repaid),
    /* No relief even at the best rate: say so, show no savings. */
    hasRelief: totalMonthly > refiLow
  };
}

export const ASSUMPTIONS = `Illustrated as your total balance refinanced over ${cfg.termYearsMin} to ${cfg.termYearsMax} years. Real terms depend entirely on what your business qualifies for; this is not an offer or a promise of any rate or payment.`;

/* Required with every comparison, on the page and in the PDF (handoff 03). */
export const CAVEAT =
  'Illustrative only. Whether consolidation is possible depends on your business’s eligibility, the lender, and program rules. Many owners do qualify for better structures — let’s find out if you do.';

export const NO_SAVINGS = 'Your current structure may already be reasonable — but let’s confirm.';

/* The longer term trades monthly relief for a higher total. Always shown with the relief. */
export const TRADE_OFF =
  'Lower payments over a longer term usually mean paying more in total. The point is getting your cash flow back, so the business can cover payroll and keep operating while the debt gets paid down.';

/* REVIEW for Michael: everything below is drafted from his 2026-12-17 answers. */
export const HOW_WE_HELP =
  'This is usually solvable, and the fix is rarely another advance on top. Depending on what your business qualifies for, we either refinance your advances into one longer-term loan, or help you find the money to pay them off, so you end up with one payment the business can carry in an ordinary month.';

export const UNDER_MIN_YEARS = `Most refinancing options need at least ${cfg.minYearsInBusiness} years in business, so a full refinance may not be possible yet. A call can still help you avoid making it worse and plan for when it is.`;

export const PAYMENTS_REDUCED = 'You said some of these payments have already been reduced. Bring that agreement to the call: it matters for what comes next.';

export const CALL_STEPS = [
  'Ariel from our team calls you, usually within 15 minutes during office hours (Mon–Fri, 8:30 AM – 5:00 PM Central), to go over what you entered.',
  'Michael reviews the full picture: every advance, what’s left on each, and your recent bank statements.',
  'You get a straight answer on what’s realistic for your business and what it would cost.'
];

export const AVOID = [
  'Taking a new advance to cover the last one. Stacking is how most owners end up here, and each new one makes the next payment bigger.',
  'Signing anything new before someone has looked at the whole picture.'
];

export const BRING = [
  'Your last 4 months of business bank statements',
  'Every funding agreement (MCA contracts and loan documents)',
  'Your most recent business tax return'
];
