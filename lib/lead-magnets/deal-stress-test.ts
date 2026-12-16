/*
 * The Deal Stress Test (handoff 06). Every assumption comes from config.
 * The 1.25x / 1.5x verdict shows on the free teaser (approved by the human).
 * Checked by: npx tsx scripts/test-deal-stress-test.ts
 */
import { formatDscr } from '../dscr/calc';
import { leadMagnetConfig } from './config';
import { financeDeal, maxPrice, type Deal } from './price-solver';

const { rates, dscr: D, acquisition: A } = leadMagnetConfig;

export const MAGNET_ID = 'deal-stress-test';

export { pmt, maxPrice, type Deal } from './price-solver';

export type Verdict = 'pencils' | 'tight' | 'no-cashflow';

export function stressTest(d: Deal) {
  const r = financeDeal(d);
  const verdict: Verdict =
    r.cashForDebt <= 0 ? 'no-cashflow' : r.dscr === null || r.dscr >= D.strongDSCR ? 'pencils' : r.dscr >= D.targetLenderDSCR ? 'tight' : 'no-cashflow';
  return { ...r, verdict };
}

export const supportedPrices = (d: Deal) => ({ healthy: maxPrice(d, D.targetLenderDSCR), comfortable: maxPrice(d, D.strongDSCR) });

export const VERDICT: Record<Verdict, string> = { pencils: 'Pencils', tight: 'Tight', 'no-cashflow': 'Doesn’t cash-flow' };

export function verdictLine(r: ReturnType<typeof stressTest>): string {
  if (r.cashForDebt <= 0) return 'After your salary, there’s no cash left to pay a loan.';
  if (r.dscr === null) return 'With no loan in this structure, there’s no debt to cover.';
  const t = D.targetLenderDSCR.toFixed(2);
  if (r.verdict === 'pencils') return `After your salary, the business earns about $${formatDscr(r.dscr)} for every $1 of loan payments. That’s comfortable room.`;
  if (r.verdict === 'tight') return `It covers the payments, but with little room if revenue dips. Lenders commonly look for at least ${t}x.`;
  return `At this price and structure, the cash flow falls short of the ${t}x lenders commonly look for.`;
}

export const ASSUMPTIONS =
  `Assumes a ${rates.sbaTermYears}-year SBA-style loan at ~${(rates.sbaTermRate * 100).toFixed(1)}%, ` +
  `real estate over ${rates.realEstateYears} years at ~${(rates.realEstateRate * 100).toFixed(1)}%, ` +
  `and about ${Math.round(A.defaultFeesPct * 100)}% in fees added to the loan. ` +
  `“Healthy” is ${D.targetLenderDSCR.toFixed(2)}x coverage; “comfortable” is ${D.strongDSCR.toFixed(2)}x.`;
