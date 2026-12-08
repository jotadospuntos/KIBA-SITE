import type { Priority, Report, ReportSection } from './lead';
import { TESTIMONIALS } from '../testimonials';

/*
 * "Should You Borrow? A Steward's Guide to Business Debt" (lead magnet 05).
 * A gated guide like 07, plus a five-question worksheet whose answers are kept
 * in this browser and download as a PDF, and a workshop mode: ?ref=<code> from
 * WORKSHOP_GROUPS shows "Shared with you by <group>" (the ref:<code> tag comes
 * from the shared attribution, like every magnet).
 *
 * Headline, subhead, CTA, chapter titles and the five questions are the
 * handoff's. Everything else was drafted by Claude: REVIEW for Michael.
 * The seven MICHAEL TO WRITE / SELECT / SUPPLY placeholders were filled
 * 2026-12-08 so Michael can review live: his note is drafted in his voice
 * (REVIEW), the scriptures are NKJV picks (REVIEW), and the client stories are
 * real testimonials from lib/testimonials.ts, verbatim, never invented ones.
 * The placeholder block type stays for any future gap.
 */

export const MAGNET_ID = 'stewardship-guide';
export const TIER = 'guide';
export const STORAGE_KEY = 'kiba-stewardship-guide';
export const FREE_CHAPTERS = 2;

/* Workshop mode: ?ref=<code> -> the group's name. One line per partner group. */
export const WORKSHOP_GROUPS: Record<string, string> = {
  'sample-fellowship': 'Sample Business Fellowship' // example entry; replace with real groups
};

export type Placeholder = 'MICHAEL TO WRITE' | 'MICHAEL TO SELECT' | 'MICHAEL TO SUPPLY';
export type Block =
  | string
  | { lead?: string; list: string[] }
  | { placeholder: Placeholder; note: string }
  | { compare: { left: string; right: string; rows: [string, string][] } };
export type Link = { label: string; href: string };
export type Chapter = { id: string; title: string; blocks: Block[]; link?: Link };

export type Question = { id: string; q: string; prompt: string };

/* The handoff's five questions, verbatim. Ids are the localStorage keys. */
export const QUESTIONS: Question[] = [
  {
    id: 'purpose',
    q: 'What specifically will this money do, and how will it pay itself back?',
    prompt: 'What will it buy, what will that produce, and when will it show up in your numbers?'
  },
  {
    id: 'slow-season',
    q: 'Could the business repay it comfortably in a slow season?',
    prompt: 'Think about your weakest month or quarter in the last two years, not your best one.'
  },
  {
    id: 'strategy',
    q: 'Am I borrowing from strategy or from urgency?',
    prompt: 'Would you still choose this loan if you had three more months to decide? What is driving the deadline?'
  },
  {
    id: 'cost',
    q: 'Do I fully understand the cost, the terms, and the payment schedule?',
    prompt: 'Note the total you’ll repay, how often payments come out, and the cost of paying early.'
  },
  {
    id: 'counsel',
    q: 'Who else does this decision affect, and have I sought wise counsel?',
    prompt: 'List the people who carry this with you, and who you have asked for an honest opinion.'
  }
];

export type Financing = 'soon' | 'later' | 'no';
export const FINANCING: { value: Financing; label: string }[] = [
  { value: 'soon', label: 'Yes, within 3 months' },
  { value: 'later', label: 'Yes, but later on' },
  { value: 'no', label: 'Not right now' }
];
/* The handoff: within 3 months = warm, everyone else nurture. */
export const financingPriority = (f: Financing | null): Priority => (f === 'soon' ? 'warm' : 'nurture');

export const GUIDE_DISCLAIMER =
  'General education only, not financial, legal or tax advice, and not a loan offer, approval, or commitment. KIBA does not originate loans or make credit decisions. Talk to an advisor about your own situation.';

/* Real testimonials, verbatim (lib/testimonials.ts), never invented stories. Picked by name. */
const STORY_NAMES = ['Business Owner', 'Michael T.', 'Russell J.'];
const CLIENT_STORIES: Block[] = STORY_NAMES.flatMap((n) => {
  const t = TESTIMONIALS.find((x) => x.name === n);
  if (!t) throw new Error(`stewardship guide: no testimonial named ${n}`);
  const paras = t.quote.split('\n\n');
  return [...paras.map((p, i) => (i === 0 ? '“' : '') + p + (i === paras.length - 1 ? '”' : '')), `— ${t.anonymous ? 'A business owner' : t.name}, ${t.role}`];
});

/* REVIEW: every chapter body. */
export const CHAPTERS: Chapter[] = [
  {
    id: 'note',
    title: 'A note from Michael',
    blocks: [
      // REVIEW: drafted in Michael's voice by Claude; only facts already on the site (25+ years in lending).
      'I have spent more than 25 years in lending, and in that time I have seen debt do two very different things. I have seen a well-sized loan let an owner buy the equipment, the building or the business that changed what their family could do. And I have sat across from owners carrying several merchant cash advances at once, using one to make the payments on another, who were never given a clear answer about what any of it cost.',
      'The difference was rarely effort or character. Most of the time it came down to whether anyone slowed the decision down long enough to ask the right questions before the papers were signed.',
      'This guide is not here to talk you into a loan or out of one. It is here to help you make the decision the way a steward would: slowly enough to see it clearly, honestly enough to see the risks, and with the people who matter in the room.'
    ]
  },
  {
    id: 'tool',
    title: 'Debt isn’t good or bad. It’s a tool.',
    blocks: [
      'Some owners have been taught that all debt is dangerous. Others treat it as free fuel. Both views skip the question that matters: what will this particular debt do, for this particular business, at this particular moment?',
      'A hammer builds a house or breaks a window. Debt is the same. Used for the right job, at the right size, with a plan to repay it, it can let a business do in one year what would otherwise take ten. Used to cover a gap nobody has explained, it can take years of good work with it.',
      {
        lead: 'Debt tends to serve a business when:',
        list: [
          'It pays for something that produces income: equipment that does more work, a location that brings more customers, a business that already earns.',
          'The payment fits inside the cash the business already makes, with room to spare.',
          'The owner understands exactly what it costs and when it is due.'
        ]
      },
      {
        lead: 'It tends to enslave a business when:',
        list: [
          'It covers a recurring shortfall instead of fixing what causes it.',
          'The payments come out faster than the money comes in.',
          'One loan is taken to make the payments on another.'
        ]
      },
      '“The rich rules over the poor, and the borrower is servant to the lender.” Proverbs 22:7 (NKJV)' // REVIEW: Michael's pick
    ]
  },
  {
    id: 'wise-vs-dangerous',
    title: 'Wise debt vs. dangerous debt',
    blocks: [
      'The same amount of money can be wise or dangerous depending on how it is shaped. Here are the differences we look for first.',
      {
        compare: {
          left: 'Wise debt',
          right: 'Dangerous debt',
          rows: [
            ['Has a clear purpose you can write in one sentence', 'Is “for working capital” with nothing more specific behind it'],
            ['Is repaid from the income it helps create', 'Is repaid from income the business already struggles to make'],
            ['Monthly payments, over a term that matches the asset', 'Daily or weekly debits that drain the account before the month is out'],
            ['Cost is stated as a rate you can compare', 'Cost is stated as a “factor” or a fee that hides the true rate'],
            ['Leaves a cushion in a slow month', 'Only works if every month is a good month'],
            ['Taken after comparing options and asking for advice', 'Taken the same day it was offered'],
            ['Can be paid early without a penalty that traps you', 'Charges the full cost even if you repay early']
          ]
        }
      },
      'Most owners who end up in trouble did not set out to borrow dangerously. They were offered money quickly at a hard moment, and the terms looked manageable on the day they signed. That is why the next chapters slow the decision down.'
    ]
  },
  {
    id: 'sizing',
    title: 'Sizing a loan so it serves the business',
    blocks: [
      'The most useful question about any loan is not “will they approve me?” It is “can the business carry this payment and still breathe?” Lenders answer it with a measure called the debt service coverage ratio, or DSCR. It is simpler than it sounds.',
      {
        lead: 'In plain English:',
        list: [
          'Take what the business earns before interest, taxes, depreciation and amortization (EBITDA), over a year.',
          'Add up every loan payment the business makes in a year, including the new one.',
          'Divide the first number by the second.'
        ]
      },
      'A DSCR of 1.0 means every dollar the business earns goes to debt payments, with nothing left for a bad month, a repair, or the owner. Above 1.0, there is a cushion; the bigger the cushion, the more the debt is serving the business rather than the other way around. Each lender decides what cushion it wants to see, and that is a conversation worth having before you apply.',
      'If the ratio only works with next year’s hoped-for numbers, the loan is probably too big for today’s business. A smaller loan, a longer term, or a few more months of growth can turn a strain into a sound decision.'
    ],
    link: { label: 'Work out your DSCR with our free calculator', href: '/dscr-calculator' }
  },
  {
    id: 'urgency',
    title: 'Strategy vs. urgency',
    blocks: [
      '“I need it this week” is one of the most common things we hear, and one of the clearest warning signs. Urgency is not a sin. Payroll is real, and so is a deal that will not wait. But urgency changes how people decide: it narrows the options to whoever answers first, and it makes expensive money look reasonable.',
      {
        lead: 'Signs a decision is coming from urgency:',
        list: [
          'The deadline was set by the person offering the money.',
          'You have not compared a second option.',
          'You are borrowing to make a payment on another loan.',
          'You would feel embarrassed explaining the terms to someone you trust.'
        ]
      },
      'Borrowing from strategy looks different. The need was seen coming, the numbers were run, and the loan is one step in a plan you could describe to your banker, your spouse or your team. If you are in an urgent spot right now, the wise move is often to solve the next few weeks as cheaply as possible and then plan the real financing properly, rather than signing long-term terms in a short-term panic.'
    ]
  },
  {
    id: 'cost',
    title: 'Understanding the full cost',
    blocks: [
      'The cost of a loan is more than its rate. Two offers for the same amount can cost very different totals once fees, term and payment schedule are counted.',
      {
        lead: 'Before you sign, make sure you can answer:',
        list: [
          'What is the total amount I will repay, start to finish?',
          'What is the rate, stated as an annual rate I can compare with other offers?',
          'What fees are charged up front, and are they taken out of what I receive?',
          'How often do payments come out: monthly, weekly, or daily?',
          'How long is the term, and does it match how long the thing I am buying will last?',
          'What happens if I pay early? What happens if I pay late?',
          'Am I signing a personal guarantee, and what does it put at risk?'
        ]
      },
      'Payment frequency deserves special attention. A daily or weekly debit can look small on paper and still take a large share of the month’s cash before the bills are paid. Convert every payment to a monthly figure and compare it with what the business actually brings in.',
      'If an offer cannot be explained in plain language, or the person offering it is reluctant to put the terms in writing, that is your answer.'
    ]
  },
  {
    id: 'others',
    title: 'Who else this decision affects',
    blocks: [
      'A business loan is signed by one person and carried by many. A wise decision counts all of them.',
      {
        list: [
          'Your family, especially if you are signing a personal guarantee or using your home as collateral. They deserve to understand the risk before it is taken, not after.',
          'Your employees, whose jobs depend on the business staying healthy through a slow season.',
          'Your customers and suppliers, who rely on you to keep your commitments.',
          'Your community and church, where the business is part of how you serve and give.'
        ]
      },
      'None of this means you should not borrow. It means the people affected should be part of the conversation, and that “could we survive if this goes badly?” is a fair question to ask out loud.',
      '“A good man leaves an inheritance to his children’s children.” Proverbs 13:22 (NKJV)' // REVIEW: Michael's pick
    ]
  },
  {
    id: 'counsel',
    title: 'Seeking wise counsel',
    blocks: [
      'The owners who make the best borrowing decisions rarely make them alone. They ask people who have nothing to gain from the answer.',
      {
        lead: 'Good counsel usually includes:',
        list: [
          'Your accountant or bookkeeper, who knows your real numbers.',
          'A mentor or another owner who has borrowed before and will be honest with you.',
          'Your spouse or business partner.',
          'An advisor who will tell you when the answer is “not yet” or “not this loan”.'
        ]
      },
      'Be careful with counsel that is paid only when you sign. That does not make it dishonest, but it is worth knowing how the person advising you is paid, and asking them directly what they would do in your place.',
      '“Without counsel, plans go awry, but in the multitude of counselors they are established.” Proverbs 15:22 (NKJV)' // REVIEW: Michael's pick
    ]
  },
  {
    id: 'stories',
    title: 'Client stories',
    blocks: [
      'In their own words: three clients on what it was like to borrow with someone in their corner.',
      ...CLIENT_STORIES
    ]
  },
  {
    id: 'questions',
    title: 'The five questions',
    blocks: [
      'Before you sign anything, answer these five questions in writing. Writing slows the decision down just enough to see it clearly. If an answer is hard to write, that is useful information too.',
      { list: QUESTIONS.map((q) => q.q) },
      'Bring your answers to the people in the last two chapters. Then bring them to us if you would like a second opinion.'
    ],
    link: { label: 'Fill in the worksheet online', href: '#worksheet' }
  },
  {
    id: 'kiba',
    title: 'How KIBA can help',
    blocks: [
      'Kingdom Impact Business Advisors exists to help owners make these decisions with clarity first, capital second, and stewardship always. We do not originate loans, so our job is to find the right fit for your business, and to tell you when the right fit is to wait.',
      {
        lead: 'When you talk with us, we will:',
        list: [
          'Look at your real numbers and tell you what the business can comfortably carry.',
          'Explain your options in plain language, including the costs.',
          'Steer you away from debt that would hurt the business, even when it is the easiest money to get.',
          'Prepare and place the financing that fits, if it is the right time.'
        ]
      },
      'A first conversation costs nothing and does not involve a credit pull.'
    ]
  }
];

/* Every placeholder still in the guide, in chapter order (for the review doc and the test). */
export const placeholders = () =>
  CHAPTERS.flatMap((c, i) => c.blocks.flatMap((b) => (typeof b === 'object' && 'placeholder' in b ? [{ chapter: `${i + 1}. ${c.title}`, ...b }] : [])));

const WRITE_LINES = 3;

function blockSections(b: Block, heading: string): ReportSection[] {
  if (typeof b === 'string') return [{ heading, body: b }];
  if ('placeholder' in b) return [{ heading, body: `[${b.placeholder}] ${b.note}`, callout: true }];
  if ('compare' in b) return [{ heading, compare: b.compare }];
  return [{ heading, body: b.lead, items: b.list }];
}

export function guideReport(): Report {
  return {
    magnetName: 'A Steward’s Guide to Business Debt',
    cover: {
      title: 'Should you borrow?',
      subtitle: 'A steward’s guide to business debt: when debt builds a business, when it breaks one, and five questions to answer before you sign anything.'
    },
    headline: 'Before you begin',
    summary:
      'Read this guide with a decision in mind, if you have one. Each chapter looks at it from a different side, and chapter 10 turns everything into five questions to answer in writing. Take your time with it, and bring the people who carry the decision with you.',
    sections: CHAPTERS.flatMap((c, i) => [
      ...c.blocks
        // The questions chapter's list is replaced in print by the write-in questions below it.
        .filter((b) => !(c.id === 'questions' && typeof b === 'object' && 'list' in b))
        .flatMap((b, j) => blockSections(b, j === 0 ? `${i + 1}. ${c.title}` : ''))
        // Each chapter opens a page, except the first, which follows "Before you begin".
        .map((s, j) => (j === 0 ? { ...s, chapter: true, pageBreak: i > 0 } : s)),
      ...(c.id === 'questions' ? QUESTIONS.map((q, n) => ({ heading: `Question ${n + 1}`, body: `${q.q}\n${q.prompt}`, lines: WRITE_LINES })) : []),
      ...(c.link && !c.link.href.startsWith('#') ? [{ heading: '', body: `${c.link.label}: kibadvisors.com${c.link.href}` }] : [])
    ]),
    disclaimer: GUIDE_DISCLAIMER
  };
}

export type Answers = Record<string, string>;

/* The worksheet as a PDF: each answer, or blank lines to write in by hand. */
export function worksheetReport(answers: Answers): Report {
  return {
    magnetName: 'Borrowing Decision Worksheet',
    headline: 'Your borrowing decision worksheet',
    summary: 'Five questions to answer before you sign anything. Share them with the people this decision affects, and with someone whose counsel you trust.',
    signoff: false,
    sections: QUESTIONS.map((q, i) => {
      const a = answers[q.id]?.trim();
      return a ? { heading: `${i + 1}. ${q.q}`, body: a } : { heading: `${i + 1}. ${q.q}`, body: q.prompt, lines: WRITE_LINES };
    }),
    disclaimer: GUIDE_DISCLAIMER
  };
}

export type Saved = { unlocked: boolean; firstName: string; answers: Answers };

export function readSaved(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<Saved>;
    const answers = s.answers && typeof s.answers === 'object' ? Object.fromEntries(Object.entries(s.answers).filter(([, v]) => typeof v === 'string')) : {};
    return { unlocked: s.unlocked === true, firstName: typeof s.firstName === 'string' ? s.firstName : '', answers };
  } catch {
    return { unlocked: false, firstName: '', answers: {} };
  }
}

export function writeSaved(s: Saved) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* private mode / full storage: answers just aren't kept */
  }
}
