/*
 * Checks lib/lead-magnets/exit-readiness.ts.
 * Run: npx tsx scripts/test-exit-readiness.ts
 */
import assert from 'node:assert/strict';
import { PILLARS, PILLAR_MAX, QUESTIONS, scoreExitReadiness, type ExitAnswers } from '../lib/lead-magnets/exit-readiness';

// Shape: 15 questions, 3 per pillar, in pillar order; 5 options each, 4..0.
assert.equal(QUESTIONS.length, 15);
PILLARS.forEach((p, i) => assert.deepEqual(QUESTIONS.slice(i * 3, i * 3 + 3).map((q) => q.pillar), [p.id, p.id, p.id]));
for (const q of QUESTIONS) assert.deepEqual(q.options.map((o) => o.points), [4, 3, 2, 1, 0], q.id);
assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, 15);

const all = (i: number): ExitAnswers => Object.fromEntries(QUESTIONS.map((q) => [q.id, i]));

// Extremes and normalization.
let r = scoreExitReadiness(all(0), '3yr-plus');
assert.equal(r.score, 100);
assert.equal(r.tier, 'buyer-ready');
assert.deepEqual(r.moves, []);
for (const p of PILLARS) assert.equal(r.pillars[p.id], PILLAR_MAX);
assert.equal(r.priority, 'warm');
r = scoreExitReadiness(all(4), 'unsure');
assert.equal(r.score, 0);
assert.equal(r.tier, 'build-value');
assert.equal(r.priority, 'nurture');

// Tier edges: 48/60 = 80, 47/60 = 78, 36/60 = 60, 35/60 = 58.
const withPoints = (total: number): ExitAnswers => {
  const a = all(4); // 0 points each
  let left = total;
  for (const q of QUESTIONS) { const p = Math.min(4, left); a[q.id] = 4 - p; left -= p; }
  return a;
};
assert.equal(scoreExitReadiness(withPoints(48), 'unsure').tier, 'buyer-ready');
assert.equal(scoreExitReadiness(withPoints(47), 'unsure').tier, 'close');
assert.equal(scoreExitReadiness(withPoints(36), 'unsure').tier, 'close');
assert.equal(scoreExitReadiness(withPoints(35), 'unsure').tier, 'build-value');

// The timeline is optional (QA #11): without it, priority comes from the tier.
assert.equal(scoreExitReadiness(all(0)).priority, 'warm');
assert.equal(scoreExitReadiness(all(4)).priority, 'nurture');

// Within 12 months is always hot.
assert.equal(scoreExitReadiness(all(4), '12mo').priority, 'hot');
assert.equal(scoreExitReadiness(all(0), '12mo').priority, 'hot');

// Top moves: lowest first, ties by pillar order, only scores ≤ 2, max 3.
let a = all(0);
a.sops = 4; // 0 pts, systems
a.cpaBooks = 2; // 2 pts, financials
a.monthOff = 2; // 2 pts, owner (earlier pillar wins the tie)
a.growth = 2; // 2 pts, revenue (4th, dropped)
a.tenure = 1; // 3 pts: no move
r = scoreExitReadiness(a, 'unsure');
const move = (id: string) => QUESTIONS.find((q) => q.id === id)!.move;
assert.deepEqual(r.moves, [move('sops'), move('monthOff'), move('cpaBooks')]);
assert.equal(r.pillars.systems, 12 - 4 - 1);

console.log('exit-readiness: all checks passed');
