import { tagMagnet } from './lead';
import type { Lead } from './lead';

/*
 * The GoHighLevel custom fields a lead fills in, so smart lists and workflows
 * can filter on results (the note keeps every answer). Created by
 * `npx tsx --env-file=.env.local scripts/ghl-lead-fields.ts --create`, which
 * prints the ids to paste here. Never rename a field's key in GHL.
 *
 * lm_last_score is TEXT on purpose: not every magnet has a score, and "none"
 * has to overwrite the previous magnet's. Filter numbers on the per-magnet fields.
 */
export const LEAD_FIELDS = {
  lm_last_magnet: { id: '', name: 'LM Last Magnet', type: 'TEXT' },
  lm_last_tier: { id: '', name: 'LM Last Tier', type: 'TEXT' },
  lm_last_score: { id: '', name: 'LM Last Score', type: 'TEXT' },
  lm_last_submitted_at: { id: '', name: 'LM Last Submitted At', type: 'DATE' },
  lm_language: { id: '', name: 'LM Language', type: 'TEXT' },
  bank_ready_score: { id: '', name: 'Bank Ready Score', type: 'NUMERICAL' },
  dscr: { id: '', name: 'DSCR', type: 'NUMERICAL' },
  borrowing_power: { id: '', name: 'Borrowing Power', type: 'MONETORY' }, // GHL's own spelling
  payment_relief_total_monthly: { id: '', name: 'Payment Relief Total Monthly', type: 'MONETORY' },
  deal_healthy_price: { id: '', name: 'Deal Healthy Price', type: 'MONETORY' },
  seller_price_low: { id: '', name: 'Seller Price Low', type: 'MONETORY' },
  seller_price_high: { id: '', name: 'Seller Price High', type: 'MONETORY' },
  exit_readiness_score: { id: '', name: 'Exit Readiness Score', type: 'NUMERICAL' }
} as const;
export type LeadField = keyof typeof LEAD_FIELDS;

/* Outputs come from the browser: a money field only ever takes a number, and
   "none" (no price works) is 0 so it replaces an older result. */
const money = (v: Lead['outputs'][string] | undefined) => (typeof v === 'number' ? v : 0);

export function leadFieldValues(lead: Lead, receivedAt: string): Partial<Record<LeadField, string | number>> {
  const o = lead.outputs;
  const shared = {
    lm_last_magnet: tagMagnet(lead.magnetId),
    lm_last_tier: lead.tier,
    lm_last_score: lead.score === null ? 'none' : String(lead.score),
    lm_last_submitted_at: receivedAt.slice(0, 10)
  };
  switch (lead.magnetId) {
    case 'bank-ready-score':
      return { ...shared, ...(lead.score === null ? {} : { bank_ready_score: lead.score }) };
    case 'dscr-borrowing-power':
      return { ...shared, ...(lead.score === null ? {} : { dscr: lead.score }), borrowing_power: money(o.borrowing_power) };
    case 'payment-relief-check':
      return { ...shared, payment_relief_total_monthly: money(o.totalMonthly) };
    case 'deal-stress-test':
      return { ...shared, deal_healthy_price: money(o.healthyPrice) };
    case 'seller-financeability':
      return { ...shared, seller_price_low: money(o.priceLow), seller_price_high: money(o.priceHigh) };
    case 'exit-readiness':
      return { ...shared, ...(lead.score === null ? {} : { exit_readiness_score: lead.score }) };
    case 'green-card-acquisition-guide':
      return { ...shared, lm_language: o.language === 'es' ? 'es' : 'en' };
    default:
      return shared;
  }
}
