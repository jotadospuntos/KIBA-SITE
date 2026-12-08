/*
 * Can a Buyer Finance Your Business? (handoff 09). A typical buyer from config
 * (salary, down payment, fees, rates) and the shared solver give the price range
 * a lender would likely finance. The verdict shows on the free teaser
 * (approved by the human); the range is gated.
 * Checked by: npx tsx scripts/test-seller-financeability.ts
 */
import { leadMagnetConfig } from './config';
import { maxPrice } from './price-solver';

const { dscr: D, acquisition: A } = leadMagnetConfig;

export const MAGNET_ID = 'seller-financeability';

export type Trend = 'growing' | 'flat' | 'declining';
export type Timeline = '12mo' | '1-3yr' | 'curious';
export type Verdict = 'within' | 'slightly-above' | 'above' | 'range-only';

export type SellerInput = {
  askingPrice: number | null; // null = "not sure yet"
  sde: number[]; // most recent first; blanks already dropped
  trend: Trend;
  realEstate: number;
};

/* Lenders take the lower of the latest year and the average. */
export const sdeUsed = (sde: number[]) => Math.min(sde[0], sde.reduce((s, n) => s + n, 0) / sde.length);

export function financeability(s: SellerInput) {
  const sde = sdeUsed(s.sde);
  const buyer = {
    price: 0, sde, salary: A.defaultBuyerSalary, downPct: A.defaultDownPaymentPct, workingCapital: 0,
    sellerNote: 0, standby: false, noteRate: A.sellerNoteRate, noteYears: A.sellerNoteYears, realEstate: s.realEstate, capex: 0
  };
  const priceHigh = maxPrice(buyer, D.targetLenderDSCR);
  const priceLow = maxPrice(buyer, D.sellerRangeLowDSCR);
  const a = s.askingPrice;
  const verdict: Verdict =
    a === null ? 'range-only' : priceHigh === null ? 'above' : a <= priceHigh ? 'within' : a <= priceHigh * (1 + A.sellerSlightlyAbovePct) ? 'slightly-above' : 'above';
  const gap = a !== null && priceHigh !== null ? Math.max(0, a - priceHigh) : null;
  return { sdeUsed: sde, cashForDebt: sde - A.defaultBuyerSalary, priceLow, priceHigh, verdict, gap };
}

export const VERDICT: Record<Verdict, string> = {
  within: 'Within financeable range',
  'slightly-above': 'Slightly above range',
  above: 'Above financeable range',
  'range-only': 'Your range is ready'
};

export const PRIORITY = { '12mo': 'hot', '1-3yr': 'warm', curious: 'nurture' } as const;

export function verdictLine(r: ReturnType<typeof financeability>, trend: Trend): string {
  const declining = trend === 'declining' ? ' Lenders discount declining earnings; your real range may be lower.' : '';
  if (r.priceHigh === null)
    return `After a typical buyer pays themselves a salary, there isn’t enough cash flow left to support a loan.${declining}`;
  const line = {
    within: 'Your asking price fits what a typical buyer could likely finance.',
    'slightly-above': 'Your asking price sits a little above what a typical buyer could likely finance. A seller note or some price flexibility may close the gap.',
    above: 'Your asking price is well above what a typical buyer could likely finance. Deals priced like this often fall apart in underwriting.',
    'range-only': 'We’ve estimated the price range a typical buyer could likely finance.'
  }[r.verdict];
  return line + declining;
}

export const ASSUMPTIONS =
  `Assumes a typical buyer who takes a $${A.defaultBuyerSalary.toLocaleString('en-US')} salary, puts ${Math.round(A.defaultDownPaymentPct * 100)}% down ` +
  `and borrows the rest on a ${leadMagnetConfig.rates.sbaTermYears}-year SBA-style loan at ~${(leadMagnetConfig.rates.sbaTermRate * 100).toFixed(1)}% ` +
  `with about ${Math.round(A.defaultFeesPct * 100)}% in fees; real estate over ${leadMagnetConfig.rates.realEstateYears} years at ~${(leadMagnetConfig.rates.realEstateRate * 100).toFixed(1)}%. ` +
  `Earnings are the lower of your latest year and your average. The range runs from ${D.sellerRangeLowDSCR.toFixed(2)}x to ${D.targetLenderDSCR.toFixed(2)}x debt coverage.`;

export const SELLER_DISCLAIMER = 'Estimates only. Not a valuation or appraisal.';
