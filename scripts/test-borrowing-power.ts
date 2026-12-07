/*
 * Checks lib/lead-magnets/borrowing-power.ts.
 * Run: npx tsx scripts/test-borrowing-power.ts
 */
import assert from 'node:assert/strict';
import { borrowingPower, presentValue } from '../lib/lead-magnets/borrowing-power';
import { leadMagnetConfig } from '../lib/lead-magnets/config';

const { sbaTermRate, sbaTermYears } = leadMagnetConfig.rates;

// PV: $100,000 at 10.5% over 10 years has a $1,349.35 payment (standard amortization).
assert.ok(Math.abs(presentValue(1349.35, 0.105, 10) - 100_000) < 1);
assert.equal(presentValue(1000, 0, 10), 120_000);

// Zero existing debt: no DSCR, tier no-debt, full EBITDA / 1.25 is available.
const z = borrowingPower(150_000, 0);
assert.equal(z.dscr, null);
assert.equal(z.tier, 'no-debt');
assert.equal(z.availableAnnual, 120_000);
const expected = Math.floor(presentValue(10_000, sbaTermRate, sbaTermYears) / 5000) * 5000;
assert.equal(z.amount, expected);
assert.equal(z.amount! % 5000, 0);
assert.ok(z.range!.low < z.amount! && z.range!.high > z.amount!);
assert.equal(z.priority, 'hot');
assert.equal(z.overLeveraged, false);

// The DscrPromo example: 314,000 / 220,800 = 1.42x -> in-range.
const ex = borrowingPower(314_000, 220_800);
assert.equal(ex.tier, 'in-range');
assert.ok(ex.amount! > 0);

// Over-leveraged: coverage below the target leaves nothing for new debt.
const o = borrowingPower(120_000, 100_000); // 1.2x
assert.equal(o.tier, 'below');
assert.equal(o.amount, null);
assert.equal(o.range, null);
assert.equal(o.overLeveraged, true);
assert.equal(o.priority, 'warm');

// Under 1x and a loss.
assert.equal(borrowingPower(50_000, 100_000).tier, 'under-1');
const loss = borrowingPower(-10_000, 0);
assert.equal(loss.amount, null);
assert.equal(loss.overLeveraged, false);

// Bands at the edges.
assert.equal(borrowingPower(150_000, 100_000).tier, 'strong');
assert.equal(borrowingPower(125_000, 100_000).tier, 'in-range');
assert.equal(borrowingPower(100_000, 100_000).tier, 'below');

console.log('borrowing-power: all checks passed');
