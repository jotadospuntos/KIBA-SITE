import { toSlug } from './lead';
import type { Attribution } from './lead';

/*
 * Browser-only. Analytics events and first-touch attribution for lead magnets.
 *
 * Events go to what app/layout.tsx installs: GA4 (gtag) and the Meta Pixel.
 * Both skip /admin and may be blocked, hence the optional calls. There is no
 * GTM or LinkedIn tag on the site.
 *
 * lm_lead_submit is the conversion: it is sent to Meta as the standard `Lead`
 * event, and must be marked as a key event once in GA4 (Admin -> Events).
 */

export type LmEvent =
  | 'lm_view'
  | 'lm_start'
  | 'lm_step_complete'
  | 'lm_complete'
  | 'lm_gate_view'
  | 'lm_lead_submit'
  | 'lm_booking_click'
  | 'lm_pdf_download';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function track(event: LmEvent, params: { magnet_id: string; tier?: string; step?: number }) {
  if (typeof window === 'undefined') return;
  const p = { tier: 'none', ...params };
  window.gtag?.('event', event, p);
  if (event === 'lm_lead_submit') window.fbq?.('track', 'Lead', { content_name: p.magnet_id, content_category: p.tier });
  else window.fbq?.('trackCustom', event, p);
}

const KEY = 'kiba-lm-attribution';
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;

/* First touch per browser tab: the first page of the visit wins, so the UTMs
   survive moving from a landing page to the tool. Call on page mount. */
export function captureAttribution(): Attribution {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) return JSON.parse(saved) as Attribution;
  } catch {
    /* storage blocked: fall through and use this page */
  }
  const q = new URLSearchParams(location.search);
  const a: Attribution = { landingPage: (location.pathname + location.search).slice(0, 500), firstSeen: new Date().toISOString() };
  for (const k of UTM) {
    const v = q.get(k);
    if (v) a[k] = v.slice(0, 500);
  }
  const ref = toSlug(q.get('ref') ?? '');
  if (ref) a.ref = ref;
  if (document.referrer) a.referrer = document.referrer.slice(0, 500);
  try {
    sessionStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    /* fine: attribution is best effort */
  }
  return a;
}
