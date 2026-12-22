/*
 * Checks lib/lead-magnets/bank-ready-score.ts: every tier boundary, every cap,
 * the amount-vs-revenue penalty, the MCA flag and the top-3 fix order.
 * Run: npx tsx scripts/test-bank-ready-score.ts
 */
import assert from 'node:assert/strict';
import {
  BANDS, PATHS, QUESTION_ORDER, SAMPLE_ANSWERS, SCORED, bankReadyOutputs, buildBankReadyReport, decodeAnswers, encodeAnswers,
  parseAnswers, scoreBankReady, type BankReadyAnswers
} from '../lib/lead-magnets/bank-ready-score';
import { PROGRAMS, UNLISTED_PROGRAMS } from '../app/capital-solutions/solutions-data';

const PERFECT: BankReadyAnswers = {
  timeInBusiness: '5+', profit: 'both', revenueTrend: 'growing', revenueBand: '1m-3m',
  creditScore: '720+', payments: ['monthly'],
  books: 'cpa', taxReturns: 'yes', financials: 'yes',
  useOfFunds: ['acquisition'], amountBand: 'lt100k', timing: '30-90'
};
const run = (over: BankReadyAnswers) => scoreBankReady({ ...PERFECT, ...over });

// Data integrity: every pillar maxes at 25, every non-max option has a fix,
// the order lists every question once, every path is a real program page.
for (const p of ['cashFlow', 'credit', 'records', 'purpose']) {
  const max = SCORED.filter((q) => q.pillar === p).reduce((s, q) => s + Math.max(...q.options.map((o) => o.points)), 0);
  assert.equal(max, 25, `${p} max`);
}
for (const q of SCORED) {
  const max = Math.max(...q.options.map((o) => o.points));
  for (const o of q.options) if (o.points < max) assert.ok(o.fix, `fix for ${q.id}=${o.value}`);
}
assert.deepEqual([...QUESTION_ORDER].sort(), [...SCORED.map((q) => q.id), ...BANDS.map((b) => b.id)].sort());
const slugs = new Set([...PROGRAMS, ...UNLISTED_PROGRAMS].map((p) => p.slug));
for (const s of Object.values(PATHS).flat()) assert.ok(slugs.has(s), `path ${s}`);

// Perfect.
const top = scoreBankReady(PERFECT);
assert.equal(top.score, 100);
assert.deepEqual(top.pillars, { cashFlow: 25, credit: 25, records: 25, purpose: 25 });
assert.equal(top.tier, 'bank-ready');
assert.equal(top.priority, 'hot');
assert.deepEqual(top.fixes, []);
assert.deepEqual(top.paths, ['business-acquisition-loans', 'sba-loans']);

// 75 / 74.
const b75 = run({ profit: 'one', books: 'none', financials: 'no', creditScore: '680-719' });
assert.equal(b75.score, 75);
assert.equal(b75.tier, 'bank-ready');
const b74 = run({ profit: 'one', books: 'none', financials: 'no', useOfFunds: ['working-capital'], timing: '90+' });
assert.equal(b74.score, 74);
assert.equal(b74.tier, 'almost-there');
assert.equal(b74.priority, 'warm');

// 50 / 49.
const low = { profit: 'neither', books: 'none', financials: 'no', creditScore: '640-679', revenueTrend: 'declining' };
const b50 = run({ ...low, useOfFunds: ['refinance'], timeInBusiness: '1-2' });
assert.equal(b50.score, 50);
assert.equal(b50.tier, 'almost-there');
const b49 = run({ ...low, timeInBusiness: '1-2', useOfFunds: ['working-capital'], timing: '90+' });
assert.equal(b49.score, 49);
assert.equal(b49.tier, 'build-first');
assert.equal(b49.priority, 'nurture');
// Top 3: four answers at 0% of max; by points lost (12, 10, 5, 5), then question order.
assert.deepEqual(b49.fixes, [
  SCORED.find((q) => q.id === 'profit')!.options[2].fix,
  SCORED.find((q) => q.id === 'books')!.options[3].fix,
  SCORED.find((q) => q.id === 'revenueTrend')!.options[2].fix
]);

// Caps: credit below 640 and under a year cap at almost-there; unfiled returns force build-first.
const c1 = run({ creditScore: 'lt640' });
assert.equal(c1.score, 87);
assert.equal(c1.uncappedTier, 'bank-ready');
assert.equal(c1.tier, 'almost-there');
assert.equal(run({ timeInBusiness: 'lt1' }).tier, 'almost-there');
const c3 = run({ taxReturns: 'no' });
assert.equal(c3.score, 90);
assert.equal(c3.tier, 'build-first');
assert.equal(run({ ...low, timeInBusiness: 'lt1', creditScore: 'lt640' }).tier, 'build-first'); // a cap never raises

// Amount vs revenue (band midpoints).
assert.equal(run({ revenueBand: 'lt250k', amountBand: 'lt100k' }).ratioPenalty, 0); // 0.4
assert.equal(run({ revenueBand: '250k-500k', amountBand: '250k-500k' }).ratioPenalty, 3); // 1.0
const r5 = run({ revenueBand: 'lt250k', amountBand: '100k-250k' }); // 1.4
assert.equal(r5.ratioPenalty, 5);
assert.equal(r5.pillars.purpose, 20);
assert.equal(r5.fixes.length, 1);
assert.equal(run({ useOfFunds: ['shortfall'], timing: 'asap', revenueBand: 'lt250k', amountBand: '5m+' }).pillars.purpose, 1);

// QA #1's answers. Timing is worth 13 (decided; the handoff said 8), so Purpose is
// 9 + 13 - 5 = 17 and the total 70: the penalty IS applied. Its fix is a candidate
// but ranks behind three answers that lost a larger share of their points.
const qa = scoreBankReady({
  timeInBusiness: '5+', profit: 'one', revenueTrend: 'flat', revenueBand: '250k-500k', creditScore: '680-719', payments: ['monthly', 'weekly'],
  books: 'self', taxReturns: 'yes', financials: 'yes', useOfFunds: ['working-capital'], amountBand: '500k-1m', timing: '30-90'
});
assert.equal(qa.ratioPenalty, 5);
assert.deepEqual(qa.pillars, { cashFlow: 17, credit: 15, records: 21, purpose: 17 });
assert.equal(qa.score, 70);
assert.ok(!qa.fixes.some((f) => f.startsWith('The amount is large')));
assert.equal(run({ useOfFunds: ['working-capital'], revenueBand: '250k-500k', amountBand: '500k-1m' }).fixes.filter((f) => f.startsWith('The amount is large')).length, 1);

// MCA: weekly or daily sets the flag and makes it hot whatever the tier; the
// worst payment choice scores; weekly + daily give one fix, not two.
const m = run({ payments: ['monthly', 'weekly'] });
assert.equal(m.flagMca, true);
assert.equal(m.pillars.credit, 19);
const md = run({ ...low, timeInBusiness: '1-2', useOfFunds: ['working-capital'], timing: '90+', payments: ['weekly', 'daily'] });
assert.equal(md.tier, 'build-first');
assert.equal(md.priority, 'hot');
assert.equal(md.fixes.length, 3);
assert.equal(new Set(md.fixes).size, 3);

assert.throws(() => scoreBankReady({ ...PERFECT, books: undefined as unknown as string }));

// useOfFunds is multi-select: the lowest-scoring pick counts (like payments),
// and the paths are every pick's, once each, in option order.
const multi = run({ useOfFunds: ['acquisition', 'shortfall'] });
assert.equal(multi.pillars.purpose, 3 + 13);
assert.deepEqual(multi.paths, ['business-acquisition-loans', 'sba-loans', 'debt-restructuring', 'lines-of-credit']);
assert.ok(multi.fixes.includes(SCORED.find((q) => q.id === 'useOfFunds')!.options.find((o) => o.value === 'shortfall')!.fix!));
assert.deepEqual(run({ useOfFunds: ['equipment', 'real-estate', 'expansion'] }).paths,
  ['equipment-financing', 'sba-loans', 'commercial-real-estate-loans', 'term-loans']);
assert.equal(run({ useOfFunds: ['equipment', 'real-estate'] }).pillars.purpose, 25); // all max: no penalty for picking more
assert.throws(() => run({ useOfFunds: [] }));

// Server validation: every question answered, known values only, multi as a
// non-empty array without repeats, "No business debt" alone.
assert.deepEqual(parseAnswers(PERFECT), PERFECT);
assert.equal(parseAnswers({ ...PERFECT, useOfFunds: 'acquisition' }), null);
assert.equal(parseAnswers({ ...PERFECT, useOfFunds: [] }), null);
assert.equal(parseAnswers({ ...PERFECT, useOfFunds: ['acquisition', 'acquisition'] }), null);
assert.equal(parseAnswers({ ...PERFECT, useOfFunds: ['acquisition', 'bogus'] }), null);
assert.equal(parseAnswers({ ...PERFECT, payments: ['none', 'daily'] }), null);
assert.equal(parseAnswers({ ...PERFECT, books: 'nope' }), null);
assert.equal(parseAnswers({ ...PERFECT, timing: undefined }), null);
assert.equal(parseAnswers(null), null);

// The staff link's compact answers round-trip, and a tampered one fails.
const both = { ...PERFECT, payments: ['monthly', 'weekly'], useOfFunds: ['equipment', 'working-capital', 'refinance'] };
assert.deepEqual(decodeAnswers(encodeAnswers(both)), both);
assert.equal(decodeAnswers(encodeAnswers(both) + '.x'), null);
assert.equal(decodeAnswers(encodeAnswers(both).replace('cpa', 'x')), null);

// The GHL outputs carry multi answers as labels, and the summary's fixes and paths.
const out = bankReadyOutputs(both, scoreBankReady(both));
assert.equal(out.useOfFunds, 'Equipment, Working capital to grow, Refinancing existing debt');
assert.equal(out.paths, 'Equipment Financing, SBA Loans, Revolving Lines of Credit, Term Loans, Debt Restructuring');
assert.ok(typeof out.fix_1 === 'string' && Object.keys(out).length <= 60);
for (const v of Object.values(out)) assert.ok(String(v).length <= 500);

// The completed summary (staff PDF) lists every combined path.
const rep = buildBankReadyReport(both);
assert.equal(rep.sections.find((x) => x.heading === 'Paths that likely fit')!.items!.length, 5);

// The page's SAMPLE: "Almost there", three fixes, combined paths. If the
// scoring changes and this fails, re-check the sample still reads well.
const sample = scoreBankReady(SAMPLE_ANSWERS);
assert.equal(sample.score, 74);
assert.equal(sample.tier, 'almost-there');
assert.equal(sample.fixes.length, 3);
assert.deepEqual(sample.paths, ['equipment-financing', 'sba-loans', 'lines-of-credit', 'term-loans']);
assert.equal(SAMPLE_ANSWERS.revenueBand, '1m-3m'); // the page says "about $1.2M"

console.log('bank-ready-score: all checks passed');
