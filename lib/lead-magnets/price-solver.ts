/*
 * The acquisition-loan math shared by the Deal Stress Test (06) and the Seller
 * Financeability Check (09): payments on a deal structure, and the highest
 * price whose cash flow still meets a target DSCR. Every rate and fee comes
 * from config. Checked by: npx tsx scripts/test-deal-stress-test.ts and
 * scripts/test-seller-financeability.ts
 */
import { leadMagnetConfig } from './config';

const { rates, acquisition: A } = leadMagnetConfig;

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

export function financeDeal(d: Deal) {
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

  return { downPayment, fees, seniorLoan, businessPortion, realEstatePortion, monthlySenior, monthlyNote, annualDebtService, cashForDebt, dscr, cashLeftAfterDebt };
}

const covers = (d: Deal, price: number, target: number) => {
  const r = financeDeal({ ...d, price });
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
