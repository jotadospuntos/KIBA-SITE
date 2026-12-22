import { z } from 'zod';
import { emailSchema } from '@/lib/debt-schedule/schema';

/*
 * The lead every magnet submits, validated by the same schema in the browser
 * and in app/api/lead-magnets. Tier, flags and ref become GHL tags, so they are
 * slugs only - nothing a visitor types can reach a tag unfiltered.
 */

const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/);
const short = z.string().trim().max(500);

export const PRIORITIES = ['hot', 'warm', 'nurture'] as const;
export type Priority = (typeof PRIORITIES)[number];

/* Lowercased, unsafe characters dropped. For ?ref= before it becomes a tag. */
export const toSlug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

export const attributionSchema = z.object({
  utm_source: short.optional(),
  utm_medium: short.optional(),
  utm_campaign: short.optional(),
  utm_term: short.optional(),
  utm_content: short.optional(),
  ref: slug.optional(),
  referrer: short.optional(),
  /* The session's first magnet page, and the page the lead submitted on. */
  firstLandingPage: short.optional(),
  landingPage: short.optional(),
  /* When the session started, and when the current ref/UTMs arrived. */
  firstSeen: short.optional(),
  lastSeen: short.optional()
});
export type Attribution = z.infer<typeof attributionSchema>;

/* Magnets whose form requires a phone (decided by the human: 03, Ariel calls). */
export const PHONE_REQUIRED: ReadonlySet<string> = new Set(['payment-relief-check']);

export const leadSchema = z.object({
  magnetId: slug,
  firstName: z.string().trim().min(1, 'Please enter your first name.').max(60),
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((p) => p === '' || p.replace(/\D/g, '').length >= 10, 'Please enter a full phone number, or leave it blank.'),
  /* Only meaningful with a phone; the server drops it without one. */
  smsConsent: z.boolean(),
  tier: slug,
  score: z.number().finite().nullable(),
  priority: z.enum(PRIORITIES),
  flags: z.array(slug).max(10),
  /* The tool's computed results, for the GHL note. Flat and bounded. */
  outputs: z
    .record(z.string().max(60), z.union([z.string().max(500), z.number().finite(), z.boolean()]))
    .refine((o) => Object.keys(o).length <= 60, 'Too many outputs.'),
  attribution: attributionSchema
}).superRefine((l, ctx) => {
  if (PHONE_REQUIRED.has(l.magnetId) && !l.phone)
    ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Please enter your phone number so we can call you.' });
});
export type Lead = z.infer<typeof leadSchema>;

/* Magnets whose unlock also delivers another one. Server-side, so a visitor
   can't add a bundle tag. GHL workflows use it to avoid sending twice. */
const BUNDLES: Record<string, string[]> = { 'deal-stress-test': ['buyers-kit'] };

/* Where a handoff's tag name differs from the magnet id or from tier:/flag:. */
const MAGNET_TAG: Record<string, string> = { 'green-card-acquisition-guide': 'green-card-guide' };
const TIER_PREFIX: Record<string, string> = {
  'payment-relief-check': 'severity',
  'deal-stress-test': 'verdict',
  'seller-financeability': 'verdict'
};
export const tagMagnet = (magnetId: string) => MAGNET_TAG[magnetId] ?? magnetId;
/* lang-es -> lang:es, timeline-12mo -> timeline:12mo, anything else -> flag:<flag>. */
const flagTag = (f: string) => (/^(lang|timeline)-/.test(f) ? f.replace('-', ':') : `flag:${f}`);

/* PRIORITIES is highest first. A contact keeps the highest priority any of
   their submissions earned; lib/lead-magnets/ghl.ts removes the rest. */
export const highestPriority = (tags: string[], own: Priority): Priority =>
  PRIORITIES.find((p) => p === own || tags.includes(`priority:${p}`)) ?? own;

/* The GHL tag convention (handoff 00, 2.4). */
export function leadTags(lead: Lead): string[] {
  return [
    `lm:${tagMagnet(lead.magnetId)}`,
    ...(BUNDLES[lead.magnetId] ?? []).map((b) => `lm:${b}`),
    `${TIER_PREFIX[lead.magnetId] ?? 'tier'}:${lead.tier}`,
    `priority:${lead.priority}`,
    ...lead.flags.map(flagTag),
    ...(lead.attribution.ref ? [`ref:${lead.attribution.ref}`] : []),
    ...(lead.phone && lead.smsConsent ? ['sms:consented'] : [])
  ];
}

/* The report a magnet produces: rendered as the PDF, and the same shape any
   future emailed copy will use. */
export type ReportSection = {
  heading: string;
  body?: string;
  items?: string[];
  bars?: { label: string; value: number; max: number }[];
  /* Draw items as empty tick boxes (a printable checklist) instead of bullets. */
  checkboxes?: boolean;
  /* Guide layout (05): a chapter title instead of an eyebrow, start on a new
     page, body as a highlighted callout, a two-column comparison, ruled lines to write on. */
  chapter?: boolean;
  pageBreak?: boolean;
  callout?: boolean;
  compare?: { left: string; right: string; rows: [string, string][] };
  lines?: number;
};
export type Report = {
  magnetName: string; // "The Bank-Ready Score"
  headline: string; // "Almost there — 68 / 100"
  summary: string;
  sections: ReportSection[];
  /* Replaces the calculator disclaimer, for magnets that estimate nothing. */
  disclaimer?: string;
  /* A full navy title page before the report (guides). */
  cover?: { title: string; subtitle: string };
  /* false drops Michael's photo + booking block (a one-page worksheet). */
  signoff?: boolean;
};
