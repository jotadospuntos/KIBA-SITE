import type { Priority, Report } from './lead';

/*
 * The Buyer's Financing Checklist (lead magnet 08). A gated guide: no math.
 * The item titles are the handoff's draft; every `why` line and section intro
 * was written by Claude. ALL of it is REVIEW for Michael before launch.
 *
 * Item ids are the localStorage keys for ticked items: rename a title freely,
 * but changing an id un-ticks it for everyone who saved progress.
 */

export const MAGNET_ID = 'buyers-checklist';
export const STORAGE_KEY = 'kiba-buyers-checklist';

export type Item = { id: string; title: string; why: string };
export type Section = { id: string; heading: string; intro: string; items: Item[] };

export const SECTIONS: Section[] = [
  {
    id: 'buyer',
    heading: 'From you (the buyer)',
    intro: 'What a lender will ask you for. Start gathering it now; most of it takes longer than people expect.', // REVIEW
    items: [
      { id: 'pfs', title: 'Personal financial statement', why: 'Your assets and debts in one place, so the lender can see what you’d have left after the down payment.' },
      { id: 'personal-tax', title: 'Personal tax returns (recent years)', why: 'They confirm your income and surface any tax issues early, while there’s still time to explain them.' },
      { id: 'resume', title: 'Resume showing management or industry experience', why: 'Lenders want to see that you can run this business: experience managing people, in this industry, or both.' },
      { id: 'down-payment', title: 'Proof and source of down payment funds', why: 'Statements showing the money and where it came from. Large recent deposits will need an explanation.' },
      { id: 'credit-letter', title: 'Credit explanation for any past issues', why: 'A short, honest letter about late payments, collections or anything else on your report. Better from you than found by them.' },
      { id: 'first-year-plan', title: 'Basic plan for the first year', why: 'Who runs it day to day, what stays the same, and what you plan to change. It shows you’ve thought past closing.' }
    ]
  },
  {
    id: 'seller',
    heading: 'From the seller',
    intro: 'Ask for these early. How a seller responds tells you a lot about the deal.', // REVIEW
    items: [
      { id: 'business-tax', title: 'Business tax returns (recent years)', why: 'These are the numbers a lender works from, which may not be the numbers in the listing.' },
      { id: 'interim', title: 'Interim P&L and balance sheet (year to date)', why: 'How this year is going, so nobody is relying only on last year.' },
      { id: 'addbacks', title: 'SDE / add-back schedule, with support for each add-back', why: 'Every add-back needs a statement, receipt or ledger entry behind it. One that can’t be supported may not be counted.' },
      { id: 'customers', title: 'Customer list summary and concentration', why: 'Top customers as a share of revenue. If losing one would hurt badly, you and the lender both need to know.' },
      { id: 'lease', title: 'Lease, and the landlord’s willingness to assign it or sign a new one', why: 'If the business needs its location, confirm it can stay there, and for how long.' },
      { id: 'equipment', title: 'Equipment list and condition', why: 'What comes with the business, how old it is, and what will need replacing soon.' },
      { id: 'employees', title: 'Employee list (roles, tenure, key people)', why: 'Who does what, how long they’ve been there, and whether the people who matter most are staying.' },
      { id: 'licenses', title: 'Licenses, permits and contracts that must transfer', why: 'Anything the business can’t operate without. Some transfer easily; some must be reissued in your name.' },
      { id: 'debts', title: 'Existing debts and liens to be paid at closing', why: 'Anything owed against the business is usually paid off at closing. Know the payoff amounts early.' }
    ]
  },
  {
    id: 'red-flags',
    heading: 'Red flags to catch early',
    intro: 'Tick each one once you’ve checked for it. Any of these can stop a deal in underwriting.', // REVIEW
    items: [
      { id: 'mismatch', title: 'Tax returns don’t match the P&L or the listing numbers', why: 'Ask why. If the price is based on numbers a lender won’t use, the price may need to change.' },
      { id: 'unsupported-addbacks', title: 'Add-backs that can’t be documented', why: 'If the seller can’t show it, rerun the deal without it and see whether it still works.' },
      { id: 'concentration', title: 'One customer is a large share of revenue', why: 'Ask what happens if they leave, and whether the relationship is with the business or with the owner.' },
      { id: 'declining', title: 'Declining revenue explained away as “temporary”', why: 'Ask for monthly numbers. A real one-off has an explanation you can check.' },
      { id: 'lease-expiring', title: 'Lease expiring soon with no renewal', why: 'Get the renewal or a new lease agreed before you’re far down the road.' },
      { id: 'owner-dependent', title: 'The owner is the business', why: 'If customers, suppliers or staff are loyal to the owner, plan a real transition period and put it in writing.' },
      { id: 'no-documents', title: 'Seller won’t provide documents before LOI', why: 'Serious sellers expect the request. Reluctance now usually means harder questions later.' }
    ]
  }
];

export const ITEM_COUNT = SECTIONS.reduce((n, s) => n + s.items.length, 0);

/* REVIEW: replaces the calculator disclaimer (this guide estimates nothing). */
export const CHECKLIST_DISCLAIMER =
  'A general guide, not legal, tax or lending advice. Every lender and every deal is different; your lender will tell you exactly what they need. This is not a loan offer, approval, or commitment. KIBA does not originate loans or make credit decisions.';

export const STAGES = [
  { value: 'searching', label: 'Searching' },
  { value: 'evaluating', label: 'Evaluating a deal' },
  { value: 'under-loi', label: 'Under LOI' }
] as const;
export type Stage = (typeof STAGES)[number]['value'];

export const stagePriority = (s: Stage | null): Priority => (s === 'under-loi' ? 'hot' : 'warm');

export function checklistReport(): Report {
  return {
    magnetName: 'The Buyer’s Financing Checklist',
    headline: 'Your deal folder, before underwriting',
    summary: 'What lenders will ask you for, what to get from the seller, and the red flags to catch before you’re under LOI.',
    sections: SECTIONS.map((s) => ({
      heading: s.heading,
      body: s.intro,
      checkboxes: true,
      items: s.items.map((i) => `${i.title}. ${i.why}`)
    })),
    disclaimer: CHECKLIST_DISCLAIMER
  };
}

/* Saved in the browser. `unlocked` is set by this page's form or by the Deal
   Stress Test's unlock (the Buyer's Kit), so a kit lead isn't asked twice. */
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

export const unlockChecklist = (firstName: string) => writeSaved({ ...readSaved(), unlocked: true, firstName });
