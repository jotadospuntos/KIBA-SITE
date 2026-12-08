/*
 * The Deal Stress Test (handoff 06). Every assumption comes from config.
 * The 1.25x / 1.5x verdict shows on the free teaser (approved by the human).
 * Checked by: npx tsx scripts/test-deal-stress-test.ts
 */
import { leadMagnetConfig } from './config';

const { rates, dscr: D, acquisition: A } = leadMagnetConfig;

export const MAGNET_ID = 'deal-stress-test';

/* Level monthly payment on a fully amortizing loan. */
export function pmt(principal: number, annualRate: number, years: number): number {
  if (principal <= 0) return 0;
  const i = annualRate / 12;
  const n = years * 12;
  return i === 0 ? principal / n : (principal * i) / (1 - (1 + i) ** -n);
}

export type Deal = {
  price: number;
  sde: number;
  salary: number;
  downPct: number; // share of the price
  workingCapital: number;
  sellerNote: number;
  standby: boolean;
  noteRate: number;
  noteYears: number;
  realEstate: number; // value of real estate included in the price
  capex: number; // annual reserve
};

export type Verdict = 'pencils' | 'tight' | 'no-cashflow';

export function stressTest(d: Deal) {
  const downPayment = d.price * d.downPct;
  const financed = Math.max(0, d.price + d.workingCapital - downPayment - d.sellerNote);
  // shortcut: real estate takes the first dollars of the senior loan; a lender may split it pro rata instead.
  const realEstatePortion = Math.min(Math.max(0, d.realEstate), financed);
  // Fees on the business portion, iterated once (handoff): not re-charged on themselves.
  const fees = A.defaultFeesPct * (financed - realEstatePortion);
  const businessPortion = financed - realEstatePortion + fees;
  const seniorLoan = businessPortion + realEstatePortion;

  const monthlySenior = pmt(businessPortion, rates.sbaTermRate, rates.sbaTermYears) + pmt(realEstatePortion, rates.realEstateRate, rates.realEstateYears);
  const monthlyNote = d.standby ? 0 : pmt(d.sellerNote, d.noteRate, d.noteYears);
  const annualDebtService = (monthlySenior + monthlyNote) * 12;
  const cashForDebt = d.sde - d.salary - d.capex;
  const dscr = annualDebtService > 0 ? cashForDebt / annualDebtService : null;
  const cashLeftAfterDebt = cashForDebt - annualDebtService;

  const verdict: Verdict =
    cashForDebt <= 0 ? 'no-cashflow' : dscr === null || dscr >= D.strongDSCR ? 'pencils' : dscr >= D.targetLenderDSCR ? 'tight' : 'no-cashflow';

  return { downPayment, fees, seniorLoan, businessPortion, realEstatePortion, monthlySenior, monthlyNote, annualDebtService, cashForDebt, dscr, cashLeftAfterDebt, verdict };
}

const covers = (d: Deal, price: number, target: number) => {
  const r = stressTest({ ...d, price });
  return r.cashForDebt > 0 && (r.dscr === null || r.dscr >= target);
};

/* The highest price at which DSCR still meets `target`, holding every other
   input (and the down-payment %) fixed. DSCR only falls as price rises, so a
   binary search converges. null = no price works (no cash after salary, or the
   seller note alone breaks the target). Rounded down to $5k. */
export function maxPrice(d: Deal, target: number): number | null {
  if (!covers(d, 0, target)) return null;
  let lo = 0;
  let hi = Math.max(d.price, 100_000);
  while (covers(d, hi, target)) {
    lo = hi;
    hi *= 2;
    if (hi > 1e10) return null; // never runs out of coverage: not a real deal
  }
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2;
    if (covers(d, mid, target)) lo = mid;
    else hi = mid;
  }
  return Math.floor(lo / 5000) * 5000;
}

export const supportedPrices = (d: Deal) => ({ healthy: maxPrice(d, D.targetLenderDSCR), comfortable: maxPrice(d, D.strongDSCR) });

export const VERDICT: Record<Verdict, string> = { pencils: 'Pencils', tight: 'Tight', 'no-cashflow': 'Doesn’t cash-flow' };

export function verdictLine(r: ReturnType<typeof stressTest>): string {
  if (r.cashForDebt <= 0) return 'After your salary, there’s no cash left to pay a loan.';
  if (r.dscr === null) return 'With no loan in this structure, there’s no debt to cover.';
  const t = D.targetLenderDSCR.toFixed(2);
  if (r.verdict === 'pencils') return `After your salary, the business earns about $${r.dscr.toFixed(2)} for every $1 of loan payments. That’s comfortable room.`;
  if (r.verdict === 'tight') return `It covers the payments, but with little room if revenue dips. Lenders commonly look for at least ${t}x.`;
  return `At this price and structure, the cash flow falls short of the ${t}x lenders commonly look for.`;
}

export const ASSUMPTIONS =
  `Assumes a ${rates.sbaTermYears}-year SBA-style loan at ~${(rates.sbaTermRate * 100).toFixed(1)}%, ` +
  `real estate over ${rates.realEstateYears} years at ~${(rates.realEstateRate * 100).toFixed(1)}%, ` +
  `and about ${Math.round(A.defaultFeesPct * 100)}% in fees added to the loan. ` +
  `“Healthy” is ${D.targetLenderDSCR.toFixed(2)}x coverage; “comfortable” is ${D.strongDSCR.toFixed(2)}x.`;
