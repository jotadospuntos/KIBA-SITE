import { toSlug } from './lead';
import type { Attribution } from './lead';

/*
 * Browser-only. Analytics events and per-tab attribution for lead magnets.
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
  | 'lm_pdf_download'
  | 'lm_sample_view'
  | 'lm_call_booked';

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
  else if (event === 'lm_call_booked') window.fbq?.('track', 'Schedule', { content_name: p.magnet_id, content_category: p.tier });
  else window.fbq?.('trackCustom', event, p);
  if (event === 'lm_booking_click') {
    try {
      localStorage.setItem(BOOKING_KEY, JSON.stringify({ magnet_id: p.magnet_id, tier: p.tier, at: Date.now() }));
    } catch {
      /* storage blocked: the booking just isn't attributed */
    }
  }
}

/*
 * Booked calls. The calendar opens on GoHighLevel in a new tab, so the page
 * can't see the booking; GHL's post-booking redirect (/ty-cal) can. A booking
 * click leaves this marker (localStorage: the new tab shares it), and /ty-cal
 * calls trackCallBooked(), which fires lm_call_booked (Meta: Schedule) once.
 * shortcut: only counts if that calendar redirects to /ty-cal, within a day of the click.
 */
const BOOKING_KEY = 'kiba-lm-booking-click';
export function trackCallBooked() {
  try {
    const m = JSON.parse(localStorage.getItem(BOOKING_KEY) ?? 'null') as { magnet_id: string; tier: string; at: number } | null;
    localStorage.removeItem(BOOKING_KEY);
    if (m && Date.now() - m.at < 86_400_000) track('lm_call_booked', { magnet_id: m.magnet_id, tier: m.tier });
  } catch {
    /* nothing to attribute */
  }
}

const KEY = 'kiba-lm-attribution';
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;

/*
 * One tab's attribution. The session's first page and referrer are kept; a
 * later link with its own ?ref= or UTMs replaces the old ones (latest wins).
 * UTMs are replaced as a set: mixing two links' tags would describe a campaign
 * that never ran. Pure, so scripts/test-lead-magnets.ts can check it.
 */
export function mergeAttribution(saved: Attribution | null, url: URL, referrer: string, now: string): Attribution {
  const page = (url.pathname + url.search).slice(0, 500);
  const base: Attribution = saved ?? { firstSeen: now, ...(referrer ? { referrer: referrer.slice(0, 500) } : {}) };
  const next: Attribution = { ...base, firstLandingPage: base.firstLandingPage ?? base.landingPage ?? page, landingPage: page };

  const ref = toSlug(url.searchParams.get('ref') ?? '');
  if (ref) next.ref = ref;
  const utms = UTM.flatMap((k) => {
    const v = url.searchParams.get(k);
    return v ? [[k, v.slice(0, 500)] as const] : [];
  });
  if (utms.length) {
    for (const k of UTM) delete next[k];
    Object.assign(next, Object.fromEntries(utms));
  }
  if (next.ref !== base.ref || UTM.some((k) => next[k] !== base[k])) next.lastSeen = now;
  return next;
}

/* Reads, merges the current page in, and saves. Call on page mount and on submit. */
export function captureAttribution(): Attribution {
  let saved: Attribution | null = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Attribution | null;
  } catch {
    /* storage blocked: use this page only */
  }
  const a = mergeAttribution(saved, new URL(location.href), document.referrer, new Date().toISOString());
  try {
    sessionStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    /* fine: attribution is best effort */
  }
  return a;
}
