/*
 * The Bank-Ready Score (lead magnet 01, docs/lead-magnets/01-bank-ready-score.md).
 * Every question, option, weight and fix message is data here; the page only
 * renders it. Checked by `npx tsx scripts/test-bank-ready-score.ts`.
 *
 * Four pillars of 25 points. Ten scored questions plus two supporting ones
 * (timing is 13/11/3, not the handoff's 8/7/2: those left Purpose at 20; decided)
 * (revenue and amount bands) that only adjust Purpose.
 */

import { getProgram } from '@/app/capital-solutions/solutions-data';
import type { Priority, Report } from './lead';

export const MAGNET_ID = 'bank-ready-score';

export type Pillar = 'cashFlow' | 'credit' | 'records' | 'purpose';
export const PILLARS: { id: Pillar; label: string }[] = [
  { id: 'cashFlow', label: 'Cash flow' },
  { id: 'credit', label: 'Credit' },
  { id: 'records', label: 'Records' },
  { id: 'purpose', label: 'Purpose' }
];
export const PILLAR_MAX = 25;

/* `fix` is required on every option below its question's max (the test checks). */
export type ScoredOption = { value: string; label: string; points: number; fix?: string };
export type ScoredQuestion = {
  id: string;
  pillar: Pillar;
  kind: 'single' | 'multi';
  title: string;
  help?: string;
  /* multi only: the option that can't be combined with the others. */
  exclusive?: string;
  options: ScoredOption[];
};
export type BandOption = { value: string; label: string; midpoint: number };
export type BandQuestion = { id: 'revenueBand' | 'amountBand'; title: string; help?: string; options: BandOption[] };

const MCA_FIX =
  'Your current payment structure may be squeezing cash flow. See whether longer-term financing could ease it.';

export const SCORED: ScoredQuestion[] = [
  {
    id: 'timeInBusiness',
    pillar: 'cashFlow',
    kind: 'single',
    title: 'How long has the business been operating?',
    options: [
      { value: 'lt1', label: 'Less than a year', points: 0, fix: 'Most bank and SBA lenders want to see at least a year or two of operating history. Use this time to build a clean track record: separate accounts, current books and filed returns.' },
      { value: '1-2', label: '1–2 years', points: 3, fix: 'A shorter history narrows your options, but it doesn’t close them. Strong records and a clear plan for the money carry more weight while the track record grows.' },
      { value: '2-5', label: '2–5 years', points: 6, fix: 'You have a real track record. Make sure your returns and books tell the same story about it, because lenders will compare them.' },
      { value: '5+', label: '5 years or more', points: 8 }
    ]
  },
  {
    id: 'profit',
    pillar: 'cashFlow',
    kind: 'single',
    title: 'Did the business show a profit on its last two tax returns?',
    options: [
      { value: 'both', label: 'Yes, both years', points: 12 },
      { value: 'one', label: 'One of the two years', points: 6, fix: 'Lenders size a loan from the profit on your returns. Talk with your CPA about what drove the down year and be ready to explain it in a sentence or two.' },
      { value: 'neither', label: 'Neither, or not sure', points: 0, fix: 'Lenders repay a loan from profit, and they read it from your tax returns. Before applying, look at whether write-offs are hiding real profit, or whether the business needs to earn more first.' }
    ]
  },
  {
    id: 'revenueTrend',
    pillar: 'cashFlow',
    kind: 'single',
    title: 'Revenue over the past 12 months is…',
    options: [
      { value: 'growing', label: 'Growing', points: 5 },
      { value: 'flat', label: 'Flat', points: 3, fix: 'Flat revenue is fine when margins are healthy. Show a lender where the money goes and why the business is stable.' },
      { value: 'declining', label: 'Declining', points: 0, fix: 'A decline raises the first question every lender asks: why? Have a clear, honest answer and a plan before you apply.' }
    ]
  },
  {
    id: 'creditScore',
    pillar: 'credit',
    kind: 'single',
    title: 'Your personal credit score is roughly…',
    help: 'Your best guess is fine. Nothing here checks your credit.',
    options: [
      { value: '720+', label: '720 or higher', points: 15 },
      { value: '680-719', label: '680–719', points: 11, fix: 'Your credit is workable. Paying revolving balances below 30% of their limits is often the quickest way to move the score before you apply.' },
      { value: '640-679', label: '640–679', points: 6, fix: 'Your credit may limit your options or raise your rate. Bring card balances down and keep every payment on time for a few months; both tend to move the score.' },
      { value: 'lt640', label: 'Below 640', points: 2, fix: 'Credit below 640 rules out most bank and SBA options today. Pull your free reports, dispute any errors, and work balances down before you apply.' },
      { value: 'unsure', label: 'Not sure', points: 4, fix: 'Check your credit before a lender does. Your free reports at annualcreditreport.com show what they will see, and errors are worth disputing early.' }
    ]
  },
  {
    id: 'payments',
    pillar: 'credit',
    kind: 'multi',
    title: 'How are your current business debt payments made?',
    exclusive: 'none',
    options: [
      { value: 'none', label: 'No business debt', points: 10 },
      { value: 'monthly', label: 'Monthly', points: 10 },
      { value: 'weekly', label: 'Weekly', points: 4, fix: MCA_FIX },
      { value: 'daily', label: 'Daily', points: 0, fix: MCA_FIX }
    ]
  },
  {
    id: 'books',
    pillar: 'records',
    kind: 'single',
    title: 'Who keeps your books?',
    options: [
      { value: 'cpa', label: 'A CPA or bookkeeper, and they’re current', points: 10 },
      { value: 'self', label: 'I do, and they’re current', points: 6, fix: 'Self-kept books are a fine start. Having a CPA review them before you apply gives a lender more confidence in the numbers.' },
      { value: 'behind', label: 'They’re behind', points: 2, fix: 'Get your books current. Lenders read clean, recent financials as a sign of a well-run business, and it’s often the single biggest fix.' },
      { value: 'none', label: 'No real books', points: 0, fix: 'Start with real books. A bookkeeper can usually catch up the past year, and no bank or SBA lender will move forward without them.' }
    ]
  },
  {
    id: 'taxReturns',
    pillar: 'records',
    kind: 'single',
    title: 'Are your last two years of business and personal tax returns filed?',
    options: [
      { value: 'yes', label: 'Yes, all filed', points: 10 },
      { value: 'partial', label: 'On extension, or one is missing', points: 4, fix: 'Finish the outstanding return. Lenders usually need two full years on file, and an extension often means waiting until it’s done.' },
      { value: 'no', label: 'No', points: 0, fix: 'File any outstanding returns first. Most bank and SBA lenders can’t move forward without them.' }
    ]
  },
  {
    id: 'financials',
    pillar: 'records',
    kind: 'single',
    title: 'Could you produce a current P&L and balance sheet within a week?',
    options: [
      { value: 'yes', label: 'Yes', points: 5 },
      { value: 'no', label: 'No, or not sure', points: 0, fix: 'Ask your bookkeeper for a year-to-date P&L and balance sheet now. Lenders ask for both, and having them ready shortens the whole process.' }
    ]
  },
  {
    id: 'useOfFunds',
    pillar: 'purpose',
    kind: 'multi',
    title: 'What is the money for?',
    options: [
      { value: 'acquisition', label: 'Buying a business', points: 12 },
      { value: 'equipment', label: 'Equipment', points: 12 },
      { value: 'real-estate', label: 'Real estate', points: 12 },
      { value: 'expansion', label: 'Expansion', points: 12 },
      { value: 'working-capital', label: 'Working capital to grow', points: 9, fix: 'Lenders like growth capital tied to a plan. Write down what the money will do and how it pays itself back.' },
      { value: 'refinance', label: 'Refinancing existing debt', points: 8, fix: 'Refinancing works best when the new payment clearly helps. Put every existing debt on one page so a lender can see the full picture.' },
      { value: 'shortfall', label: 'Covering a shortfall or payroll', points: 3, fix: 'Borrowing to cover a shortfall often deepens it. Let’s look at what’s driving the gap first.' }
    ]
  },
  {
    id: 'timing',
    pillar: 'purpose',
    kind: 'single',
    title: 'When do you need it?',
    options: [
      { value: '30-90', label: 'In 30–90 days', points: 13 },
      { value: '90+', label: 'In 90+ days, planning ahead', points: 11, fix: 'Planning ahead is a strength. Use the time to work through the other fixes here; each one can improve the terms you’re offered.' },
      { value: 'asap', label: 'This week, as soon as possible', points: 3, fix: 'Bank and SBA loans take weeks, not days. Money that arrives this week usually costs far more. Start the process now for the next need.' }
    ]
  }
];

/* Midpoints for the amount-vs-revenue ratio. Open-ended top bands use their floor. */
export const BANDS: BandQuestion[] = [
  {
    id: 'revenueBand',
    title: 'What was the business’s revenue over the past 12 months?',
    help: 'A rough range is fine.',
    options: [
      { value: 'lt250k', label: 'Under $250K', midpoint: 125_000 },
      { value: '250k-500k', label: '$250K–$500K', midpoint: 375_000 },
      { value: '500k-1m', label: '$500K–$1M', midpoint: 750_000 },
      { value: '1m-3m', label: '$1M–$3M', midpoint: 2_000_000 },
      { value: '3m-10m', label: '$3M–$10M', midpoint: 6_500_000 },
      { value: '10m+', label: '$10M or more', midpoint: 10_000_000 }
    ]
  },
  {
    id: 'amountBand',
    title: 'Roughly how much do you need?',
    options: [
      { value: 'lt100k', label: 'Under $100K', midpoint: 50_000 },
      { value: '100k-250k', label: '$100K–$250K', midpoint: 175_000 },
      { value: '250k-500k', label: '$250K–$500K', midpoint: 375_000 },
      { value: '500k-1m', label: '$500K–$1M', midpoint: 750_000 },
      { value: '1m-5m', label: '$1M–$5M', midpoint: 3_000_000 },
      { value: '5m+', label: '$5M or more', midpoint: 5_000_000 }
    ]
  }
];

/* Amount / revenue (midpoints) -> points taken off Purpose. */
export const RATIO_PENALTIES = [
  { upTo: 0.5, penalty: 0 },
  { upTo: 1, penalty: 3 },
  { upTo: Infinity, penalty: 5 }
];
const RATIO_FIX =
  'The amount is large next to your revenue. Lenders size loans to what cash flow can repay, so a smaller first step, or a clear case for the full amount, may go further.';

/* The order shown to the visitor: each band sits beside its pillar. */
export const QUESTION_ORDER = [
  'timeInBusiness', 'profit', 'revenueTrend', 'revenueBand',
  'creditScore', 'payments',
  'books', 'taxReturns', 'financials',
  'useOfFunds', 'amountBand', 'timing'
] as const;

export type Tier = 'bank-ready' | 'almost-there' | 'build-first';
export const TIERS: Record<Tier, { min: number; name: string; summary: string }> = {
  'bank-ready': { min: 75, name: 'Bank-ready', summary: 'You’re in a strong position.' },
  'almost-there': { min: 50, name: 'Almost there', summary: 'A few fixes could change your terms.' },
  'build-first': { min: 0, name: 'Build first', summary: 'Borrowing now could cost you. Here’s a better path.' }
};
const TIER_RANK: Tier[] = ['build-first', 'almost-there', 'bank-ready'];

/* Use of funds -> program slugs (app/capital-solutions/solutions-data.ts). */
export const PATHS: Record<string, string[]> = {
  acquisition: ['business-acquisition-loans', 'sba-loans'],
  equipment: ['equipment-financing', 'sba-loans'],
  'real-estate': ['commercial-real-estate-loans', 'sba-loans'],
  expansion: ['sba-loans', 'term-loans'],
  'working-capital': ['lines-of-credit', 'term-loans'],
  refinance: ['debt-restructuring', 'sba-loans', 'term-loans'],
  shortfall: ['debt-restructuring', 'lines-of-credit']
};

export const PAYMENT_RELIEF_HREF = '/payment-relief-check';

/* The SAMPLE summary's business on /bank-ready-score: about $1.2M revenue
   ($1M–$1.5M, decided so smaller owners aren't put off). Illustrative, not a
   client. Scored by the real engine so it can't drift; the test pins it. */
export const SAMPLE_ANSWERS: Record<string, string | string[]> = {
  timeInBusiness: '5+', profit: 'one', revenueTrend: 'flat', revenueBand: '1m-3m',
  creditScore: '680-719', payments: ['monthly'],
  books: 'self', taxReturns: 'yes', financials: 'no',
  useOfFunds: ['equipment', 'working-capital'], amountBand: '250k-500k', timing: '90+'
};

export type BankReadyAnswers = Record<string, string | string[]>;

export type BankReadyResult = {
  score: number;
  pillars: Record<Pillar, number>;
  tier: Tier;
  /* The tier before caps, for the GHL note. */
  uncappedTier: Tier;
  flagMca: boolean;
  priority: Priority;
  ratioPenalty: number;
  fixes: string[];
  paths: string[];
};

const tierFor = (score: number): Tier => (score >= 75 ? 'bank-ready' : score >= 50 ? 'almost-there' : 'build-first');
const lower = (a: Tier, b: Tier) => (TIER_RANK.indexOf(a) < TIER_RANK.indexOf(b) ? a : b);

function points(q: ScoredQuestion, a: string | string[] | undefined): { pts: number; fix?: string } {
  const picked = q.options.filter((o) => (Array.isArray(a) ? a.includes(o.value) : o.value === a));
  if (!picked.length) throw new Error(`bank-ready-score: no answer for ${q.id}`);
  // Multi-select: the worst choice counts (any daily payment beats "monthly").
  const worst = picked.reduce((w, o) => (o.points < w.points ? o : w));
  return { pts: worst.points, fix: worst.fix };
}

export function scoreBankReady(answers: BankReadyAnswers): BankReadyResult {
  const pillars: Record<Pillar, number> = { cashFlow: 0, credit: 0, records: 0, purpose: 0 };
  const misses: { fix: string; ratio: number; gap: number; order: number }[] = [];

  SCORED.forEach((q, order) => {
    const max = Math.max(...q.options.map((o) => o.points));
    const { pts, fix } = points(q, answers[q.id]);
    pillars[q.pillar] += pts;
    if (pts < max && fix) misses.push({ fix, ratio: pts / max, gap: max - pts, order });
  });

  const band = (id: BandQuestion['id']) => {
    const o = BANDS.find((b) => b.id === id)!.options.find((x) => x.value === answers[id]);
    if (!o) throw new Error(`bank-ready-score: no answer for ${id}`);
    return o.midpoint;
  };
  const ratio = band('amountBand') / band('revenueBand');
  const ratioPenalty = RATIO_PENALTIES.find((r) => ratio <= r.upTo)!.penalty;
  pillars.purpose = Math.max(0, pillars.purpose - ratioPenalty);
  if (ratioPenalty) misses.push({ fix: RATIO_FIX, ratio: 1 - ratioPenalty / PILLAR_MAX, gap: ratioPenalty, order: SCORED.length });

  const score = pillars.cashFlow + pillars.credit + pillars.records + pillars.purpose;
  const uncappedTier = tierFor(score);
  let tier = uncappedTier;
  if (answers.creditScore === 'lt640' || answers.timeInBusiness === 'lt1') tier = lower(tier, 'almost-there');
  if (answers.taxReturns === 'no') tier = 'build-first';

  const payments = Array.isArray(answers.payments) ? answers.payments : [];
  const flagMca = payments.includes('weekly') || payments.includes('daily');

  /* Top 3: lowest share of the question's max first, then the most points
     lost, then question order. Two MCA options share one fix: de-duplicate. */
  misses.sort((a, b) => a.ratio - b.ratio || b.gap - a.gap || a.order - b.order);
  const fixes = [...new Set(misses.map((m) => m.fix))].slice(0, 3);

  return {
    score,
    pillars,
    tier,
    uncappedTier,
    flagMca,
    priority: tier === 'bank-ready' || flagMca ? 'hot' : tier === 'almost-there' ? 'warm' : 'nurture',
    ratioPenalty,
    fixes,
    paths: pathsFor(answers.useOfFunds)
  };
}

/* Every selected use's paths, once each, in option order. */
function pathsFor(uses: string | string[] | undefined): string[] {
  const picked = Array.isArray(uses) ? uses : uses ? [uses] : [];
  const q = SCORED.find((s) => s.id === 'useOfFunds')!;
  return [...new Set(q.options.filter((o) => picked.includes(o.value)).flatMap((o) => PATHS[o.value] ?? []))];
}

const question = (id: string) => SCORED.find((s) => s.id === id) ?? BANDS.find((b) => b.id === id)!;
const isMulti = (id: string) => SCORED.some((s) => s.id === id && s.kind === 'multi');

/* Answers from the browser, checked against the question data (the server's
   trust boundary). Null if anything is missing, unknown or doubled. */
export function parseAnswers(raw: unknown): BankReadyAnswers | null {
  if (!raw || typeof raw !== 'object') return null;
  const out: BankReadyAnswers = {};
  for (const id of QUESTION_ORDER) {
    const q = question(id);
    const allowed = new Set(q.options.map((o) => o.value));
    const v = (raw as Record<string, unknown>)[id];
    if (isMulti(id)) {
      if (!Array.isArray(v) || !v.length || new Set(v).size !== v.length || !v.every((x) => typeof x === 'string' && allowed.has(x))) return null;
      const exclusive = 'exclusive' in q ? q.exclusive : undefined;
      if (exclusive && v.includes(exclusive) && v.length > 1) return null;
      out[id] = v as string[];
    } else {
      if (typeof v !== 'string' || !allowed.has(v)) return null;
      out[id] = v;
    }
  }
  return out;
}

/* Compact, URL-safe form for the staff report link: values in QUESTION_ORDER,
   joined by '.', a multi answer's picks by '~' (no option value has either). */
export const encodeAnswers = (a: BankReadyAnswers) =>
  QUESTION_ORDER.map((id) => (Array.isArray(a[id]) ? (a[id] as string[]).join('~') : a[id])).join('.');
export function decodeAnswers(code: string): BankReadyAnswers | null {
  const parts = code.split('.');
  if (parts.length !== QUESTION_ORDER.length) return null;
  return parseAnswers(Object.fromEntries(QUESTION_ORDER.map((id, i) => [id, isMulti(id) ? parts[i].split('~') : parts[i]])));
}

export const answerLabel = (id: string, value: string | string[]) => {
  const vals = Array.isArray(value) ? value : [value];
  return question(id).options.filter((o) => vals.includes(o.value)).map((o) => o.label).join(', ');
};

/* The GHL note's "Results" (lib/lead-magnets/ghl.ts): every answer as labels,
   the pillars, and the completed summary's fixes and paths, so staff can read
   the whole report on the contact. */
export function bankReadyOutputs(a: BankReadyAnswers, r: BankReadyResult): Record<string, string | number> {
  const outputs: Record<string, string | number> = { score: r.score, uncappedTier: r.uncappedTier, amountVsRevenuePenalty: r.ratioPenalty };
  for (const p of PILLARS) outputs[`pillar_${p.id}`] = r.pillars[p.id];
  for (const id of QUESTION_ORDER) outputs[id] = answerLabel(id, a[id]);
  r.fixes.forEach((f, i) => (outputs[`fix_${i + 1}`] = f));
  outputs.paths = r.paths.map((s) => getProgram(s)?.name ?? s).join(', ');
  return outputs;
}

export const MCA_COPY =
  'Daily or weekly payments usually mean short-term, high-cost funding. Before adding anything, it’s worth seeing whether longer-term financing could ease the squeeze on cash flow.';
export const pathsIntro = (tier: Tier) =>
  tier === 'build-first'
    ? 'Once the fixes above are in place, these are the paths that usually fit a request like yours.'
    : 'Based on what the money is for, these are the paths that likely fit.';

/* The completed Bank-Ready Summary. NOT shown to the visitor (decided: it is
   sent after the discovery call and documents); staff open it as a PDF from
   the signed link in the GHL note (/api/lead-magnets/report). */
export function buildBankReadyReport(a: BankReadyAnswers): Report {
  const r = scoreBankReady(a);
  const tier = TIERS[r.tier];
  return {
    magnetName: 'The Bank-Ready Score',
    headline: `${tier.name}: ${r.score} / 100`,
    summary: tier.summary,
    sections: [
      { heading: 'Your score by pillar', bars: PILLARS.map((p) => ({ label: p.label, value: r.pillars[p.id], max: PILLAR_MAX })) },
      ...(r.fixes.length ? [{ heading: 'Your top fixes', items: r.fixes }] : []),
      ...(r.flagMca ? [{ heading: 'About your payment schedule', body: MCA_COPY }] : []),
      {
        heading: 'Paths that likely fit',
        body: pathsIntro(r.tier),
        items: r.paths.map((s) => getProgram(s)).filter((p) => p !== undefined).map((p) => `${p.name}: kibadvisors.com/capital-solutions/${p.slug}`)
      },
      { heading: 'Your next step', body: 'Prepared after your discovery call and a review of your documents. Your advisor will walk you through these fixes and the paths above, and which one to start with.' }
    ]
  };
}
