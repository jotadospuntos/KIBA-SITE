import type { Priority, Report } from './lead';

/*
 * The SBA Roadmap (lead magnet 04). A gated guide: no math.
 * Stage titles are the handoff's; every other line was drafted by Claude.
 *   CONFIRM = a stage duration Michael must set.
 *   VERIFY  = an SBA document requirement Michael must check.
 *   REVIEW  = drafted copy for Michael to approve.
 * The checklist items marked FAQ come from lib/faq.ts's "What documents will I
 * need to apply?" answer; everything else is REVIEW.
 *
 * Item ids are the localStorage keys for ticked items: rename a title freely,
 * but changing an id un-ticks it for everyone who saved progress.
 */

export const MAGNET_ID = 'sba-roadmap';
export const STORAGE_KEY = 'kiba-sba-roadmap';
export const FREE_STAGES = 2; // stages shown before the form (the handoff's preview)

export type Link = { label: string; href: string; newTab?: boolean };
export type Stage = {
  id: string;
  title: string;
  duration: string; // CONFIRM, every one
  happens: string;
  you: string;
  stuck: string;
  links?: Link[];
};

/* REVIEW: all copy. CONFIRM: every duration. */
export const STAGES: Stage[] = [
  {
    id: 'readiness',
    title: 'Readiness check',
    duration: '1–2 weeks',
    happens: 'Before any application, we look at the three things every SBA lender starts with: whether your cash flow covers the new payment, where your credit stands, and what the money is for.',
    you: 'Pull your last full year of numbers and your current debt payments, and be ready to say in a sentence or two what the loan will pay for.',
    stuck: 'Applying before the cash flow supports the payment. A decline is harder to come back from than a few months of preparation.',
    // shortcut: add the Bank-Ready Score (/bank-ready-score) here once lead magnet 01 is merged.
    links: [{ label: 'Check your DSCR', href: '/dscr-calculator' }]
  },
  {
    id: 'documents',
    title: 'Gather documents',
    duration: '1–3 weeks',
    happens: 'The lender needs a full, current file before anyone can review it. Most delays later in the process trace back to this stage.',
    you: 'Work through the document checklist. Get your books current, and pull statements and returns now rather than when the lender asks.',
    stuck: 'Books that aren’t up to date. A P&L that is three months behind stops everything until it’s caught up.',
    links: [
      { label: 'Open the document checklist', href: '#sba-checklist' },
      { label: 'Build your debt schedule', href: '/debt-schedule', newTab: true }
    ]
  },
  {
    id: 'package',
    title: 'Package & lender match',
    duration: 'A few days to 2 weeks',
    happens: 'KIBA structures the request (amount, purpose, what you’re offering as support) and matches it with lenders whose appetite fits your business and your deal.',
    you: 'Answer our questions honestly, including the awkward ones. Anything a lender will find, we want to know first.',
    stuck: 'Sending the same file to many lenders at once. Each one pulls its own picture of you, and a scattered request is harder to place.'
  },
  {
    id: 'underwriting',
    title: 'Lender review & underwriting',
    duration: '2–4 weeks',
    happens: 'The lender’s underwriter works through your file, checks the numbers against each other, and comes back with questions and conditions.',
    you: 'Answer the underwriter’s questions quickly and completely. A same-day reply keeps your file at the top of the pile.',
    stuck: 'Slow or partial answers. Each round trip can add days, and a file that goes quiet loses its place.'
  },
  {
    id: 'commitment',
    title: 'Approval & commitment letter',
    duration: 'About 1 week',
    happens: 'If the lender approves, you receive a commitment letter: the amount, the terms, and the conditions that must be met before closing.',
    you: 'Read every condition, not just the rate and the amount. We go through it with you line by line.',
    stuck: 'Signing without reading the conditions. They decide how much work is left before you can close.'
  },
  {
    id: 'conditions',
    title: 'Closing conditions',
    duration: '2–4 weeks',
    happens: 'The conditions in the commitment letter get cleared. Depending on the loan, that can include appraisals, insurance, landlord or legal items, and title work.',
    you: 'Start on any third party (insurance agent, landlord, attorney) the day you get the letter. They set the pace here, not you.',
    stuck: 'Waiting on third parties. An appraisal or a landlord’s signature can take longer than the whole underwriting stage.'
  },
  {
    id: 'funding',
    title: 'Closing & funding',
    duration: '1–2 weeks',
    happens: 'Final documents are signed and the loan funds. Any debts being paid off are usually paid directly at closing.',
    you: 'Review the closing documents before the day, have your ID and any required funds ready, and plan how the money will be put to work.',
    stuck: 'Last-minute surprises: a lien nobody mentioned, an expired document, or a payoff figure that has changed.'
  }
];

export type Item = { id: string; title: string; why: string; link?: Link };
export type Section = { id: string; heading: string; items: Item[] };

export const SECTIONS: Section[] = [
  {
    id: 'financials',
    heading: 'Your financials',
    items: [
      { id: 'bank-statements', title: '3–6 months of business bank statements', why: 'All pages, every business account. Lenders read them for deposits, balances and any regular payments to other lenders.' }, // FAQ
      { id: 'business-tax', title: 'Business tax returns (recent years)', why: 'Signed, complete returns with all schedules. They’re the numbers underwriting works from.' }, // FAQ. VERIFY: how many years (commonly 3)
      { id: 'personal-tax', title: 'Personal tax returns (recent years)', why: 'For each owner. They show your income outside the business and surface tax issues early.' }, // FAQ. VERIFY: how many years, and which owners
      { id: 'pnl', title: 'Year-to-date profit & loss statement', why: 'How this year is going, so the lender isn’t relying only on last year’s return.' }, // FAQ
      { id: 'balance-sheet', title: 'Year-to-date balance sheet', why: 'What the business owns and owes today. It should tie to the P&L for the same date.' }, // FAQ
      { id: 'debt-schedule', title: 'Business debt schedule', why: 'Every loan, line, lease and advance with its balance and payment. Lenders use it to work out what your cash flow already carries.', link: { label: 'Build yours online', href: '/debt-schedule', newTab: true } },
      { id: 'aging', title: 'Accounts receivable and payable aging', why: 'Who owes you, who you owe, and how late. Often requested when receivables are a large part of the business.' } // VERIFY
    ]
  },
  {
    id: 'business',
    heading: 'Your business',
    items: [
      { id: 'license', title: 'Business license', why: 'Current and in the business’s legal name.' }, // FAQ
      { id: 'voided-check', title: 'Voided business check', why: 'For the account the loan will fund into and payments will come from.' }, // FAQ
      { id: 'org-docs', title: 'Ownership information and organizational documents', why: 'Articles of organization or incorporation, the operating agreement or bylaws, and who owns what percentage.' },
      { id: 'lease', title: 'Lease or purchase agreement, if applicable', why: 'If the loan involves your location or a property purchase, the lender will want the agreement itself.' } // VERIFY
    ]
  },
  {
    id: 'request',
    heading: 'You and the request',
    items: [
      { id: 'use-of-funds', title: 'Use-of-funds description', why: 'What the money pays for, item by item, with quotes or invoices where you have them.' },
      { id: 'pfs', title: 'Personal financial statement (SBA Form 413)', why: 'Your personal assets and debts, for each owner of 20% or more.' }, // VERIFY: form number and the 20% threshold
      { id: 'form-1919', title: 'Borrower information form (SBA Form 1919)', why: 'The SBA’s own application form for the business and its owners.' }, // VERIFY: form number and who completes it
      { id: 'resumes', title: 'Resumes for each owner', why: 'Lenders want to see the experience behind the business, especially for newer companies.' }, // VERIFY: which owners
      { id: 'projections', title: 'Projections, for start-ups and expansions', why: 'A realistic forecast and the assumptions behind it, when past results don’t yet show what the loan will produce.' } // VERIFY: when required
    ]
  }
];

export const ITEM_COUNT = SECTIONS.reduce((n, s) => n + s.items.length, 0);

/* REVIEW: the handoff's seven, with Claude's explanations. */
export const DELAYS: { title: string; why: string }[] = [
  { title: 'Missing or outdated documents', why: 'A statement that’s a month old when the file is reviewed has to be pulled again.' },
  { title: 'Books that aren’t current', why: 'If the P&L and balance sheet are behind, the lender waits until they’re caught up.' },
  { title: 'An unclear use of funds', why: '“Working capital” isn’t a plan. Lenders want to see what the money does.' },
  { title: 'Unexplained credit items', why: 'Late payments or collections are easier to work with when you explain them up front.' },
  { title: 'Slow answers to underwriter questions', why: 'Every day a question sits unanswered is a day added to closing.' },
  { title: 'Unresolved tax issues', why: 'A tax lien or an unfiled return usually has to be resolved, or under a payment plan, before closing.' },
  { title: 'Surprises in existing debt', why: 'A loan, lease or advance that wasn’t on the debt schedule changes the cash-flow picture late in the process.' }
];

/* REVIEW: replaces the calculator disclaimer (this guide estimates nothing). */
export const ROADMAP_DISCLAIMER =
  'A general guide, not legal, tax or lending advice. Timelines vary by lender, loan and borrower, and every lender sets its own document requirements. This is not a loan offer, approval, or commitment. KIBA does not originate loans or make credit decisions.';

export const TIMING = [
  { value: '0-3mo', label: 'In the next 3 months' },
  { value: '3-6mo', label: '3–6 months' },
  { value: '6mo-plus', label: '6+ months' }
] as const;
export type Timing = (typeof TIMING)[number]['value'];

export const timingPriority = (t: Timing | null): Priority => (t === '0-3mo' ? 'hot' : 'warm');

/* One page (checked by scripts/test-lead-magnets.ts), so the delays list goes in the checklist PDF. */
export function roadmapReport(): Report {
  return {
    magnetName: 'The SBA Roadmap',
    headline: 'The SBA process, stage by stage',
    summary: 'Seven stages from first conversation to funding. Durations are typical ranges, not promises; your lender and your file decide the real pace.',
    sections: [
      { heading: 'The seven stages', items: STAGES.map((s, i) => `${i + 1}. ${s.title} (${s.duration}). ${s.you}`) }
    ],
    disclaimer: ROADMAP_DISCLAIMER
  };
}

export function checklistReport(): Report {
  return {
    magnetName: 'The SBA Document Checklist',
    headline: 'Your SBA document checklist',
    summary: 'What lenders commonly ask for. Your lender will confirm its exact list; having these ready is what keeps a file moving.',
    sections: [
      ...SECTIONS.map((s) => ({ heading: s.heading, checkboxes: true, items: s.items.map((i) => `${i.title}. ${i.why}`) })),
      { heading: '7 things that delay closing', items: DELAYS.map((d) => `${d.title}. ${d.why}`) }
    ],
    disclaimer: ROADMAP_DISCLAIMER
  };
}

export type Saved = { unlocked: boolean; firstName: string; checked: string[] };

export function readSaved(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<Saved>;
    return { unlocked: s.unlocked === true, firstName: typeof s.firstName === 'string' ? s.firstName : '', checked: Array.isArray(s.checked) ? s.checked.filter((c) => typeof c === 'string') : [] };
  } catch {
    return { unlocked: false, firstName: '', checked: [] };
  }
}

export function writeSaved(s: Saved) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* private mode / full storage: progress just isn't kept */
  }
}
