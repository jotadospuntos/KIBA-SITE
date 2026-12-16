import type { Metadata } from 'next';
import type { Lang } from '../i18n';
import type { Priority, Report } from '../lead';
import type { Block, GuideContent, Looking } from './types';
import { en } from './en';
import { es } from './es';

export type { Block, GuideContent, Looking } from './types';

/*
 * Lead magnet 07, "Buying a US Business as a Green Card Holder": a gated guide
 * in several languages. English is at its own route; every other language is
 * served by app/[lang]/[slug] from its `path`. Adding a language = a content
 * file here + its UI strings in ../i18n.ts; no page or component changes.
 */

export const MAGNET_ID = 'green-card-acquisition-guide';
export const TIER = 'guide';
/* Per language: someone who unlocks in English and then opens the Spanish page
   gets the Spanish form, which is what sends lang:es. */
export const storageKey = (lang: Lang) => `kiba-green-card-guide:${lang}`;
export const FREE_SECTIONS = 1;

export const GUIDES: Record<Lang, GuideContent> = { en, es };

export const lookingPriority = (l: Looking | null): Priority => (l === 'specific' ? 'hot' : 'warm');

/* hreflang between every language version. Pages stay noindex until launch. */
export function guideMetadata(lang: Lang): Metadata {
  const g = GUIDES[lang];
  return {
    title: g.meta.title,
    description: g.meta.description,
    alternates: {
      canonical: g.path,
      languages: { ...Object.fromEntries(Object.values(GUIDES).map((x) => [x.lang, x.path])), 'x-default': en.path }
    },
    robots: { index: false, follow: false }
  };
}

const blockText = (b: Block) => (typeof b === 'string' ? b : b.lead ?? '');

export function guideReport(lang: Lang): Report {
  const g = GUIDES[lang];
  return {
    ...g.pdf,
    sections: g.sections.flatMap((s, i) =>
      s.blocks.map((b, j) => ({
        heading: j === 0 ? `${i + 1}. ${s.title}` : '',
        body: blockText(b) || undefined,
        items: typeof b === 'string' ? undefined : b.list,
        checkboxes: s.id === 'documents' && typeof b !== 'string'
      }))
    ),
    disclaimer: g.disclaimer
  };
}

/*
 * VERIFY: what Michael (and KIBA's lenders) must confirm before launch, by
 * section id. The copy is written neutrally ("ask your lender", "some lenders")
 * so nothing here is stated as fact today; these are the claims to check, and
 * where firmer wording could replace "varies" once confirmed.
 */
export const VERIFY: Record<string, string[]> = {
  possible: ['That KIBA’s lenders currently offer acquisition term loans to green card holders (the site says so on /business-acquisitions).'],
  financing: [
    'Down payment (equity injection): the typical % for SBA and conventional acquisitions, and which sources are accepted (gift, foreign funds, home equity).',
    'Whether green card holders are eligible for SBA 7(a) acquisition loans under current SBA rules, and any extra conditions.',
    'Whether and how a seller note can count toward the down payment (e.g. full standby rules).'
  ],
  lenders: [
    'Residency: whether lenders require a minimum time as a permanent resident, or look at the card’s expiration date / conditional (2-year) cards.',
    'Credit: minimum US credit history/score lenders expect, and whether they accept alternative credit (rent, utilities, foreign credit reports).',
    'Experience: whether foreign industry/management experience is accepted and how it should be documented.',
    'Down payment source: how long funds must be seasoned and what documentation foreign transfers need.'
  ],
  documents: [
    'How many years of personal and business tax returns (the guide says "the last few years").',
    'How many months of bank statements for the down payment.',
    'Whether lenders ask for anything specific to permanent residents beyond the card and passport (e.g. ITIN history, foreign tax returns).',
    'SBA forms (e.g. 413 personal financial statement, 1919) if the guide should name them.'
  ],
  pitfalls: ['That alternative credit evidence is worth asking about (only phrased as "ask"), and that moving money between accounts before applying causes sourcing problems.']
};
