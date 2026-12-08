/*
 * Checks lib/lead-magnets/seller-financeability.ts (and the shared solver it uses).
 * Run: npx tsx scripts/test-seller-financeability.ts
 */
import assert from 'node:assert/strict';
import { leadMagnetConfig } from '../lib/lead-magnets/config';
import { financeDeal, maxPrice } from '../lib/lead-magnets/price-solver';
import { financeability, sdeUsed } from '../lib/lead-magnets/seller-financeability';

const { dscr: D, acquisition: A } = leadMagnetConfig;

// SDE used: the lower of the latest year and the average; works with 1-3 years.
assert.equal(sdeUsed([300_000, 400_000, 500_000]), 300_000);
assert.equal(sdeUsed([500_000, 400_000, 300_000]), 400_000);
assert.equal(sdeUsed([350_000]), 350_000);

const base = { askingPrice: 1_000_000, sde: [400_000, 400_000, 400_000], trend: 'flat' as const, realEstate: 0 };
const r = financeability(base);

// The range is the shared solver at 1.35x and 1.25x for a typical config buyer.
const buyer = { price: 0, sde: 400_000, salary: A.defaultBuyerSalary, downPct: A.defaultDownPaymentPct, workingCapital: 0, sellerNote: 0, standby: false, noteRate: 0, noteYears: 1, realEstate: 0, capex: 0 };
assert.equal(r.priceHigh, maxPrice(buyer, D.targetLenderDSCR));
assert.equal(r.priceLow, maxPrice(buyer, D.sellerRangeLowDSCR));
assert.ok(r.priceLow! < r.priceHigh!);
assert.ok(financeDeal({ ...buyer, price: r.priceHigh! }).dscr! >= D.targetLenderDSCR);

// Verdict edges.
const hi = r.priceHigh!;
const v = (askingPrice: number | null) => financeability({ ...base, askingPrice }).verdict;
assert.equal(v(hi), 'within');
assert.equal(v(hi + 1), 'slightly-above');
assert.equal(v(hi * (1 + A.sellerSlightlyAbovePct)), 'slightly-above');
assert.equal(v(hi * (1 + A.sellerSlightlyAbovePct) + 1), 'above');
assert.equal(v(null), 'range-only');
assert.equal(financeability({ ...base, askingPrice: hi + 300_000 }).gap, 300_000);
assert.equal(financeability({ ...base, askingPrice: hi - 50_000 }).gap, 0);

// No cash after the buyer's salary: no range, verdict "above" (or range-only if no price).
const broke = financeability({ ...base, sde: [A.defaultBuyerSalary] });
assert.equal(broke.priceHigh, null);
assert.equal(broke.verdict, 'above');

// Real estate financed at RE terms lifts the range.
assert.ok(financeability({ ...base, realEstate: 500_000 }).priceHigh! > hi);

console.log('seller-financeability: all checks passed');
