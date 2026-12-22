/*
 * Checks lib/lead-magnets/payment-relief.ts.
 * Run: npx tsx scripts/test-payment-relief.ts
 */
import assert from 'node:assert/strict';
import { ASSUMPTIONS, amortizedMonthly, paymentRelief, severityOf, toMonthly } from '../lib/lead-magnets/payment-relief';
import { MCA_MULTIPLIER } from '../lib/dscr/calc';
import { leadMagnetConfig } from '../lib/lead-magnets/config';

const near = (a: number, b: number, tol = 0.01) => assert.ok(Math.abs(a - b) < tol, `${a} != ${b}`);

// Frequency conversion: daily/weekly must match the DSCR calculator and debt schedule.
assert.equal(toMonthly(100, 'daily'), 100 * MCA_MULTIPLIER.daily);
assert.equal(toMonthly(100, 'weekly'), 100 * MCA_MULTIPLIER.weekly);
near(toMonthly(1200, 'biweekly'), 2600);
assert.equal(toMonthly(500, 'monthly'), 500);

// Amortization: $100,000 at 10.5% / 10 yr = $1,349.35 (standard table); 0% is straight-line.
near(amortizedMonthly(100_000, 0.105, 10), 1349.35);
assert.equal(amortizedMonthly(120_000, 0, 10), 1000);

// Severity cut-offs (10% / 20%), boundaries inclusive upward.
assert.equal(severityOf(0.0999), 'manageable');
assert.equal(severityOf(0.1), 'heavy');
assert.equal(severityOf(0.1999), 'heavy');
assert.equal(severityOf(0.2), 'critical');

// A typical MCA stack: $650/day + $1,200/wk on $90k + $40k, $68k revenue.
const r = paymentRelief(68_000, [
  { name: 'A', type: 'mca', balance: 90_000, payment: 650, frequency: 'daily' },
  { name: '', type: 'short-term', balance: 40_000, payment: 1_200, frequency: 'weekly' }
]);
assert.equal(r.totalMonthly, 650 * 22 + 1200 * 4);
assert.equal(r.totalBalance, 130_000);
near(r.pctOfRevenue, 19_100 / 68_000, 1e-9);
assert.equal(r.severity, 'critical');
const { rateLow, rateHigh, termYearsMin, termYearsMax } = leadMagnetConfig.paymentRelief;
near(r.refiLow, amortizedMonthly(130_000, rateLow, termYearsMax));
near(r.refiHigh, amortizedMonthly(130_000, rateHigh, termYearsMin));
assert.ok(r.refiLow < r.refiHigh);
near(r.reliefHigh, r.totalMonthly - r.refiLow);
near(r.reliefLow, r.totalMonthly - r.refiHigh);
const repaid = [r.refiLow * termYearsMax * 12, r.refiHigh * termYearsMin * 12];
near(r.totalRepaidLow, Math.min(...repaid));
near(r.totalRepaidHigh, Math.max(...repaid));
// No rate ever reaches the visitor.
assert.ok(!/%/.test(ASSUMPTIONS));
near(r.leftAfterPayments, 68_000 - 19_100);
assert.equal(r.hasRelief, true);
// Heaviest first, and how long each lasts at today's pace.
assert.deepEqual(r.ranked.map((d) => d.index), [0, 1]);
near(r.ranked[0].monthsLeft, 90_000 / 14_300);
near(r.payoffMonths, 40_000 / 4_800);

// Already cheap: no relief claimed, never negative.
const cheap = paymentRelief(50_000, [{ name: '', type: 'other', balance: 100_000, payment: 500, frequency: 'monthly' }]);
assert.equal(cheap.hasRelief, false);
assert.equal(cheap.reliefLow, 0);
assert.equal(cheap.reliefHigh, 0);
assert.equal(cheap.severity, 'manageable');

console.log('payment-relief: all checks passed');
