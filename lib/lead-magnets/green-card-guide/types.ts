import type { Lang } from '../i18n';

/* One language's copy of the guide (lead magnet 07). A new language is one file
   of this shape, registered in ./index.ts, plus its UI strings in ../i18n.ts. */

export type Looking = 'specific' | 'searching' | 'learning';
export type Link = { label: string; href: string };
/* A paragraph, or a bullet list with an optional lead-in line. */
export type Block = string | { lead?: string; list: string[] };
/* `id` is shared across languages (scripts/test-green-card-guide.ts checks). */
export type Section = { id: string; title: string; blocks: Block[]; link?: Link };

export type GuideContent = {
  lang: Lang;
  path: string;
  meta: { title: string; description: string };
  landing: {
    eyebrow: string;
    headline: string;
    subhead: string;
    bullets: [string, string, string];
    start: string;
    heroAlt: string;
    toolHeading: string;
    toolIntro: string;
    toolNote: string;
  };
  sections: Section[];
  gate: {
    preview: string;
    locked: string;
    heading: string;
    body: string;
    submit: string;
    phoneHint: string;
    lookingLegend: string;
    looking: Record<Looking, string>;
  };
  unlocked: {
    eyebrow: string;
    pdfButton: string;
    note: string;
    bookLabel: string;
    secondary: Link;
  };
  pdf: { magnetName: string; headline: string; summary: string };
  disclaimer: string;
};
