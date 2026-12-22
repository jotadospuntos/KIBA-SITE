/*
 * npx tsx scripts/test-lead-magnets.ts
 * Checks the lead schema, the GHL tag convention and the PDF template; writes
 * scripts/out/lead-magnet-report.pdf (gitignored) to look at.
 */
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { leadSchema, leadTags, toSlug } from '../lib/lead-magnets/lead';
import { buildReportPdf } from '../lib/lead-magnets/report-pdf';
import { ITEM_COUNT, SECTIONS, checklistReport, stagePriority } from '../lib/lead-magnets/buyers-checklist';
import * as sba from '../lib/lead-magnets/sba-roadmap';
import { mergeAttribution } from '../lib/lead-magnets/track';
import { togglePick } from '../components/lead-magnets/ui';
import { formatDollarInput, formatMoneyInput } from '../lib/debt-schedule/format';
import { PDFDocument } from 'pdf-lib';

const good = {
  magnetId: 'bank-ready-score',
  firstName: 'Ana',
  email: 'ana@example.com',
  phone: '(251) 210-8445',
  smsConsent: true,
  tier: 'almost-there',
  score: 68,
  priority: 'warm',
  flags: ['mca'],
  outputs: { cashFlow: 18, revenueBand: '$500K–$1M' },
  attribution: { utm_source: 'facebook', ref: 'rivenway', landingPage: '/bank-ready-score?utm_source=facebook' }
};

const lead = leadSchema.parse(good);
assert.deepEqual(leadTags(lead), ['lm:bank-ready-score', 'tier:almost-there', 'priority:warm', 'flag:mca', 'ref:rivenway', 'sms:consented']);
assert.deepEqual(leadTags({ ...lead, phone: '', flags: [], attribution: {} }), ['lm:bank-ready-score', 'tier:almost-there', 'priority:warm']);
// The Buyer's Kit: a Deal Stress Test lead also gets lm:buyers-kit (handoff 08).
assert.deepEqual(leadTags({ ...lead, magnetId: 'deal-stress-test', tier: 'pencils', phone: '', flags: [], attribution: {} }), ['lm:deal-stress-test', 'lm:buyers-kit', 'verdict:pencils', 'priority:warm']);
assert.equal(stagePriority('under-loi'), 'hot');
assert.equal(stagePriority('searching'), 'warm');
assert.equal(stagePriority(null), 'warm');
assert.equal(new Set(SECTIONS.flatMap((s) => s.items.map((i) => i.id))).size, ITEM_COUNT, 'checklist item ids must be unique');
assert.equal(sba.timingPriority('0-3mo'), 'hot');
assert.equal(sba.timingPriority('6mo-plus'), 'warm');
assert.equal(sba.timingPriority(null), 'warm');
assert.equal(new Set(sba.SECTIONS.flatMap((s) => s.items.map((i) => i.id))).size, sba.ITEM_COUNT, 'SBA checklist item ids must be unique');
assert.equal(sba.STAGES.length, 7);

// Attribution: a ?ref= link counts whether or not it's the tab's first page (QA #4).
const u = (p: string) => new URL(p, 'https://kibadvisors.com');
const first = mergeAttribution(null, u('/stewardship-guide'), 'https://google.com/', 't1');
assert.deepEqual(first, { firstSeen: 't1', referrer: 'https://google.com/', firstLandingPage: '/stewardship-guide', landingPage: '/stewardship-guide' });
const later = mergeAttribution(first, u('/stewardship-guide?ref=sample-fellowship'), '', 't2');
assert.equal(later.ref, 'sample-fellowship');
assert.deepEqual([later.firstSeen, later.lastSeen, later.firstLandingPage], ['t1', 't2', '/stewardship-guide']);
assert.equal(mergeAttribution(null, u('/stewardship-guide?ref=sample-fellowship'), '', 't1').ref, 'sample-fellowship');
const onward = mergeAttribution(later, u('/bank-ready-score'), '', 't3');
assert.deepEqual([onward.ref, onward.lastSeen, onward.landingPage, onward.firstLandingPage], ['sample-fellowship', 't2', '/bank-ready-score', '/stewardship-guide']);
// UTMs replace as a set; a ref arriving with none leaves them alone.
const ad = mergeAttribution(null, u('/a?utm_source=facebook&utm_campaign=spring'), '', 't1');
assert.deepEqual([mergeAttribution(ad, u('/a?utm_source=google'), '', 't2')].map((x) => [x.utm_source, x.utm_campaign]), [['google', undefined]]);
assert.equal(mergeAttribution(ad, u('/a?ref=x'), '', 't2').utm_source, 'facebook');
// A tab opened before this change stored only landingPage: that was the first page.
assert.equal(mergeAttribution({ landingPage: '/old', firstSeen: 't0' }, u('/new'), '', 't1').firstLandingPage, '/old');
assert.equal(leadSchema.safeParse({ ...good, attribution: onward }).success, true);

// "No business debt" can't sit beside another payment type (QA #12).
assert.deepEqual(togglePick(['weekly', 'daily'], 'none', 'none'), ['none']);
assert.deepEqual(togglePick(['none'], 'weekly', 'none'), ['weekly']);
assert.deepEqual(togglePick(['monthly'], 'weekly', 'none'), ['monthly', 'weekly']);
assert.deepEqual(togglePick(['monthly', 'weekly'], 'weekly', 'none'), ['monthly']);

// Whole dollars show no cents in the magnets; the debt schedule always shows them (QA #16).
assert.deepEqual(['80000', '1234.5', '', 'abc', '$1,500.00'].map(formatDollarInput), ['80,000', '1,234.50', '', '', '1,500']);
assert.equal(formatMoneyInput('80000'), '80,000.00');

// Anything that becomes a tag must be a slug.
assert.equal(leadSchema.safeParse({ ...good, tier: 'Almost There' }).success, false);
assert.equal(leadSchema.safeParse({ ...good, attribution: { ref: 'x,y' } }).success, false);
assert.equal(leadSchema.safeParse({ ...good, priority: 'urgent' }).success, false);
assert.equal(leadSchema.safeParse({ ...good, email: 'nope' }).success, false);
assert.equal(leadSchema.safeParse({ ...good, phone: '555' }).success, false);
assert.equal(leadSchema.safeParse({ ...good, phone: '' }).success, true);
// The phone is required on the payment relief check only.
assert.equal(leadSchema.safeParse({ ...good, magnetId: 'payment-relief-check', phone: '' }).success, false);
assert.equal(leadSchema.safeParse({ ...good, magnetId: 'payment-relief-check' }).success, true);
assert.equal(leadSchema.safeParse({ ...good, outputs: Object.fromEntries(Array.from({ length: 61 }, (_, i) => [`k${i}`, i])) }).success, false);
assert.equal(toSlug('  RivenWay Partners!! '), 'rivenway-partners');
assert.equal(toSlug('---'), '');

buildReportPdf({
  report: {
    magnetName: 'The Bank-Ready Score',
    headline: 'Almost there — 68 / 100',
    summary: 'A few fixes could change your terms. Characters Helvetica can’t encode (≈ → ✓) must not throw.',
    sections: [
      { heading: 'Your four pillars', bars: [{ label: 'Cash flow', value: 18, max: 25 }, { label: 'Credit', value: 30, max: 25 }] },
      { heading: 'Your top 3 fixes', items: Array.from({ length: 30 }, (_, i) => `Fix ${i + 1}: a long line that has to wrap across the width of the page so the wrapping and the page breaks both get exercised.`) }
    ]
  },
  firstName: 'Ana',
  logoPng: new Uint8Array(readFileSync('public/img/kiba-logo.png')),
  photoJpg: new Uint8Array(readFileSync('public/advisors/img/michael-sylkatis.jpg'))
}).then((pdf) => {
assert.equal(Buffer.from(pdf.slice(0, 5)).toString(), '%PDF-');
mkdirSync('scripts/out', { recursive: true });
writeFileSync('scripts/out/lead-magnet-report.pdf', pdf);
return buildReportPdf({
  report: checklistReport(),
  firstName: 'Ana',
  logoPng: new Uint8Array(readFileSync('public/img/kiba-logo.png')),
  photoJpg: new Uint8Array(readFileSync('public/advisors/img/michael-sylkatis.jpg'))
}).then((c) => writeFileSync('scripts/out/buyers-checklist.pdf', c));
}).then(async () => {
const imgs = { firstName: 'Ana', logoPng: new Uint8Array(readFileSync('public/img/kiba-logo.png')), photoJpg: new Uint8Array(readFileSync('public/advisors/img/michael-sylkatis.jpg')) };
const roadmap = await buildReportPdf({ report: sba.roadmapReport(), ...imgs });
// The handoff asks for a one-page printable roadmap.
assert.equal((await PDFDocument.load(roadmap)).getPageCount(), 1, 'SBA roadmap PDF must be one page');
writeFileSync('scripts/out/sba-roadmap.pdf', roadmap);
writeFileSync('scripts/out/sba-checklist.pdf', await buildReportPdf({ report: sba.checklistReport(), ...imgs }));
console.log('lead magnets: all checks passed; wrote scripts/out/lead-magnet-report.pdf, buyers-checklist.pdf, sba-roadmap.pdf, sba-checklist.pdf');
});
