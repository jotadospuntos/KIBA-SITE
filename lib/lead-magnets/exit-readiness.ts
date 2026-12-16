/*
 * Exit Readiness Scorecard (lead magnet 10, docs/lead-magnets/10-exit-readiness-scorecard.md).
 * 15 scored questions, 3 per pillar, each 0-4 (60 max, normalized to 100), plus an
 * unscored timeline question. Questions, options, moves and pillar copy are data
 * here; the page only renders. Checked by `npx tsx scripts/test-exit-readiness.ts`.
 *
 * REVIEW (Michael): every answer option, move, pillar explanation and the
 * concentration thresholds in the customer questions were drafted for this tool.
 */

import type { Priority } from './lead';

export const MAGNET_ID = 'exit-readiness';
export const SELLER_CHECK_HREF = '/can-a-buyer-finance-your-business';

export type Pillar = 'owner' | 'financials' | 'customers' | 'revenue' | 'systems';
export const PILLARS: { id: Pillar; label: string; why: string }[] = [
  { id: 'owner', label: 'Owner dependence', why: 'Buyers pay for a business, not for a job. If the business leans on you, a buyer is paying for something that leaves when you do, and lenders price that risk in.' },
  { id: 'financials', label: 'Financial records', why: 'A buyer’s lender sizes the loan from the numbers it can verify. Clean, CPA-prepared books that match your tax returns are what turn your earnings into a price a buyer can finance.' },
  { id: 'customers', label: 'Customer concentration', why: 'When a few customers carry the business, losing one after the sale could sink the buyer’s loan payments. Buyers discount for that, or walk away.' },
  { id: 'revenue', label: 'Recurring revenue', why: 'Predictable, contracted revenue makes future cash flow easier to believe. Steady, growing revenue tends to earn a stronger price than lumpy or shrinking revenue.' },
  { id: 'systems', label: 'Systems & team', why: 'Written processes, a stable team and contracts that can transfer let a new owner step in without the business stumbling. That shows up in the price and in how smooth the hand-off is.' }
];
export const PILLAR_MAX = 12;
export const MAX_SCORE = 60;

export type ScoredQuestion = { id: string; pillar: Pillar; title: string; move: string; options: { label: string; points: number }[] };

/* Options run best → worst, worth 4..0. The test checks that. */
const scale = (labels: [string, string, string, string, string]) => labels.map((label, i) => ({ label, points: 4 - i }));

export const QUESTIONS: ScoredQuestion[] = [
  {
    id: 'monthOff', pillar: 'owner', title: 'If you took a month off, how would the business run?',
    move: 'Document your role and hand off one key responsibility this quarter.',
    options: scale(['Normally. I’m barely missed', 'Fine, with a few calls to me', 'It would slow down noticeably', 'It would struggle without me', 'It would stop'])
  },
  {
    id: 'relationships', pillar: 'owner', title: 'Do key customer relationships depend on you personally?',
    move: 'Introduce a team member into your top customer relationships.',
    options: scale(['No, my team owns them', 'Mostly my team, I stay in touch', 'About half run through me', 'Most run through me', 'All of them run through me'])
  },
  {
    id: 'secondInCommand', pillar: 'owner', title: 'Is there someone who could run day-to-day operations?',
    move: 'Identify and develop a second-in-command.',
    options: scale(['Yes, they already do', 'Yes, with a little more training', 'Possibly, with a lot of development', 'Not really', 'No one'])
  },
  {
    id: 'cpaBooks', pillar: 'financials', title: 'Are your books prepared or reviewed by a CPA?',
    move: 'Move to CPA-prepared financials; buyers and lenders trust them more.',
    options: scale(['Yes, CPA-prepared or reviewed every year', 'A CPA does the year-end close', 'A bookkeeper keeps them, no CPA review', 'I keep them myself', 'They’re behind or incomplete'])
  },
  {
    id: 'taxesMatch', pillar: 'financials', title: 'Do your tax returns match your internal financials?',
    move: 'Reconcile tax returns and books — mismatches kill deals in underwriting.',
    options: scale(['Yes, they reconcile exactly', 'Small differences we can explain', 'Some differences I couldn’t fully explain', 'They differ a lot', 'I’m not sure'])
  },
  {
    id: 'addBacks', pillar: 'financials', title: 'Can you document every add-back?',
    move: 'Start an add-back file with receipts and explanations now.',
    options: scale(['Yes, with receipts for each one', 'Most of them', 'Some of them', 'Very few', 'I don’t track add-backs'])
  },
  {
    // REVIEW: the % bands here are illustrative.
    id: 'largestCustomer', pillar: 'customers', title: 'What share of revenue comes from your largest customer?',
    move: 'Reduce reliance on your biggest customer below ~15–20% of revenue.',
    options: scale(['Under 10%', '10–15%', '15–25%', '25–40%', 'Over 40%'])
  },
  {
    id: 'halfRevenue', pillar: 'customers', title: 'How many customers make up half your revenue?',
    move: 'Broaden your customer base before going to market.',
    options: scale(['More than 20', '11–20', '6–10', '3–5', '1 or 2'])
  },
  {
    id: 'contracts', pillar: 'customers', title: 'Are your key customers under written contract?',
    move: 'Put key customers on written agreements that can transfer.',
    options: scale(['Yes, and the contracts can transfer to a buyer', 'Yes, but I’m not sure they transfer', 'Some of them', 'Handshake deals', 'No agreements at all'])
  },
  {
    id: 'recurring', pillar: 'revenue', title: 'How much of your revenue is recurring or contracted?',
    move: 'Build a recurring revenue line (service plans, retainers, subscriptions).',
    options: scale(['Over 75%', '50–75%', '25–50%', 'Under 25%', 'None, it’s all one-off'])
  },
  {
    id: 'predictable', pillar: 'revenue', title: 'How predictable is revenue month to month?',
    move: 'Smooth seasonality with off-peak offerings.',
    options: scale(['Very steady', 'Mostly steady, small swings', 'Seasonal but predictable', 'Lumpy and hard to forecast', 'Unpredictable'])
  },
  {
    id: 'growth', pillar: 'revenue', title: 'Has revenue grown over the past 3 years?',
    move: 'Show a clear growth story for the 2–3 years before sale.',
    options: scale(['Grown every year', 'Grown overall, with a dip', 'Roughly flat', 'Down slightly', 'Down significantly'])
  },
  {
    id: 'sops', pillar: 'systems', title: 'Are your core processes written down?',
    move: 'Write SOPs for your 5 most important processes.',
    options: scale(['Yes, and the team uses them', 'Most are written down', 'A few are', 'They’re mostly in my head', 'Nothing is written down'])
  },
  {
    id: 'tenure', pillar: 'systems', title: 'How long have your key employees been with you?',
    move: 'Consider retention incentives for key staff through a sale.',
    options: scale(['5 years or more', '3–5 years', '1–3 years', 'Under a year, or high turnover', 'I don’t have key employees yet'])
  },
  {
    id: 'transferable', pillar: 'systems', title: 'Are your lease, licenses and contracts transferable?',
    move: 'Review your lease and key contracts for assignability.',
    options: scale(['Yes, I’ve confirmed they all transfer', 'Most do', 'Some do', 'I haven’t checked', 'Several are tied to me personally'])
  }
];

/* Unscored and optional; drives priority and a tag (decided: same shape as 09's timeline). */
export type Timeline = '12mo' | '1-3yr' | '3yr-plus' | 'unsure';
export const TIMELINE: { value: Timeline; label: string }[] = [
  { value: '12mo', label: 'Within 12 months' },
  { value: '1-3yr', label: 'In 1–3 years' },
  { value: '3yr-plus', label: 'In 3 or more years' },
  { value: 'unsure', label: 'Not sure yet' }
];

export type Tier = 'buyer-ready' | 'close' | 'build-value';
export const TIERS: Record<Tier, { name: string; summary: string }> = {
  'buyer-ready': { name: 'Buyer-ready', summary: 'Your business already looks like one buyers and their lenders can get comfortable with.' },
  close: { name: 'Close — a year of focused work', summary: 'The foundation is there. A year of focused work on a few areas could change what buyers will pay.' },
  'build-value': { name: 'Build value first', summary: 'Selling today would likely leave money on the table. The moves below are where the value is.' }
};

/* Answers are each question's option index (0 = best). */
export type ExitAnswers = Record<string, number>;

export function scoreExitReadiness(answers: ExitAnswers, timeline?: Timeline) {
  const points = QUESTIONS.map((q) => q.options[answers[q.id]].points);
  const pillars = Object.fromEntries(PILLARS.map((p) => [p.id, 0])) as Record<Pillar, number>;
  QUESTIONS.forEach((q, i) => (pillars[q.pillar] += points[i]));
  const score = Math.round((points.reduce((s, n) => s + n, 0) / MAX_SCORE) * 100);
  const tier: Tier = score >= 80 ? 'buyer-ready' : score >= 60 ? 'close' : 'build-value';
  // Lowest three at ≤2; QUESTIONS is in pillar order, and a stable sort keeps that for ties.
  const moves = QUESTIONS.map((q, i) => ({ q, p: points[i] }))
    .filter((m) => m.p <= 2)
    .sort((a, b) => a.p - b.p)
    .slice(0, 3)
    .map((m) => m.q.move);
  const priority: Priority = timeline === '12mo' ? 'hot' : tier === 'buyer-ready' ? 'warm' : 'nurture';
  return { score, tier, pillars, moves, priority };
}
