/*
 * Checks lib/lead-magnets/deal-stress-test.ts.
 * Run: npx tsx scripts/test-deal-stress-test.ts
 */
import assert from 'node:assert/strict';
import { leadMagnetConfig } from '../lib/lead-magnets/config';
import { maxPrice, pmt, stressTest, supportedPrices, type Deal } from '../lib/lead-magnets/deal-stress-test';

const { rates, dscr: D, acquisition: A } = leadMagnetConfig;
const near = (a: number, b: number, tol = 1) => assert.ok(Math.abs(a - b) < tol, `${a} != ${b}`);

// pmt: $100,000 at 10.5% / 10 yr is $1,349.35; zero rate is straight-line; no principal, no payment.
near(pmt(100_000, 0.105, 10), 1349.35, 0.01);
assert.equal(pmt(120_000, 0, 10), 1000);
assert.equal(pmt(0, 0.1, 10), 0);
assert.equal(pmt(-5, 0.1, 10), 0);

const base: Deal = {
  price: 1_000_000, sde: 400_000, salary: 80_000, downPct: 0.1, workingCapital: 0,
  sellerNote: 0, standby: false, noteRate: 0.06, noteYears: 10, realEstate: 0, capex: 0
};

// Plain deal: loan = 900k + fees on it; DSCR = 320k / annual payments.
const r = stressTest(base);
near(r.seniorLoan, 900_000 * (1 + A.defaultFeesPct));
near(r.annualDebtService, pmt(r.seniorLoan, rates.sbaTermRate, rates.sbaTermYears) * 12);
near(r.dscr!, 320_000 / r.annualDebtService, 1e-9);
near(r.cashLeftAfterDebt, 320_000 - r.annualDebtService);

// Verdict edges follow config.
const at = (dscr: number) => stressTest({ ...base, sde: base.salary + dscr * r.annualDebtService }).verdict;
assert.equal(at(D.strongDSCR + 0.001), 'pencils');
assert.equal(at(D.strongDSCR - 0.001), 'tight');
assert.equal(at(D.targetLenderDSCR + 0.001), 'tight');
assert.equal(at(D.targetLenderDSCR - 0.001), 'no-cashflow');

// Standby note: reduces the senior loan and adds no payment. Paying note: adds its pmt.
const sb = stressTest({ ...base, sellerNote: 100_000, standby: true });
near(sb.seniorLoan, 800_000 * (1 + A.defaultFeesPct));
assert.equal(sb.monthlyNote, 0);
const paying = stressTest({ ...base, sellerNote: 100_000 });
near(paying.monthlyNote, pmt(100_000, 0.06, 10), 1e-9);
assert.ok(paying.dscr! < sb.dscr!);

// Real estate split: RE portion at the RE rate/term, no fees on it.
const re = stressTest({ ...base, realEstate: 300_000 });
assert.equal(re.realEstatePortion, 300_000);
near(re.businessPortion, 600_000 * (1 + A.defaultFeesPct));
near(re.monthlySenior, pmt(re.businessPortion, rates.sbaTermRate, rates.sbaTermYears) + pmt(300_000, rates.realEstateRate, rates.realEstateYears), 1e-9);
// RE worth more than the loan: capped at the loan.
assert.equal(stressTest({ ...base, realEstate: 5_000_000 }).realEstatePortion, 900_000);

// SDE <= salary: red, whatever the price.
const broke = stressTest({ ...base, sde: 70_000 });
assert.equal(broke.verdict, 'no-cashflow');
assert.equal(maxPrice({ ...base, sde: 70_000 }, D.targetLenderDSCR), null);

// All cash: no loan, no DSCR, pencils.
const cash = stressTest({ ...base, downPct: 1 });
assert.equal(cash.seniorLoan, 0);
assert.equal(cash.dscr, null);
assert.equal(cash.verdict, 'pencils');

// Max price converges: DSCR at the answer meets the target, $5k more does not.
for (const deal of [base, { ...base, realEstate: 300_000, sellerNote: 100_000 }, { ...base, workingCapital: 50_000, capex: 20_000 }]) {
  const p = maxPrice(deal, D.targetLenderDSCR)!;
  assert.equal(p % 5000, 0);
  assert.ok(stressTest({ ...deal, price: p }).dscr! >= D.targetLenderDSCR);
  assert.ok(stressTest({ ...deal, price: p + 10_000 }).dscr! < D.targetLenderDSCR);
  const { healthy, comfortable } = supportedPrices(deal);
  assert.ok(comfortable! < healthy!);
}

// A paying seller note too big for the cash flow on its own: no price works.
assert.equal(maxPrice({ ...base, sde: 100_000, sellerNote: 500_000 }, D.targetLenderDSCR), null);

console.log('deal-stress-test: all checks passed');
