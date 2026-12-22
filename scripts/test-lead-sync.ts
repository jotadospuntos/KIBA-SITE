/*
 * npx tsx --conditions=react-server scripts/test-lead-sync.ts
 * Runs lib/lead-magnets/ghl.ts's syncLead against a fake GoHighLevel (fetch is
 * stubbed; nothing leaves the machine): one priority per contact, the handoffs'
 * tag names, custom fields last, and what happens when a step fails.
 */
import assert from 'node:assert/strict';
import { LEAD_FIELDS, leadFieldValues } from '../lib/lead-magnets/ghl-fields';
import { syncLead } from '../lib/lead-magnets/ghl';
import { leadSchema, leadTags, type Lead } from '../lib/lead-magnets/lead';

process.env.GHL_PRIVATE_TOKEN = 'test';
const lead = (over: Partial<Lead>) =>
  leadSchema.parse({ magnetId: 'bank-ready-score', firstName: 'Ana', email: 'ana@example.com', phone: '', smsConsent: false, tier: 'almost-there', score: 70, priority: 'warm', flags: [], outputs: {}, attribution: {}, ...over });

let tags: string[] = [];
let calls: string[] = [];
let failOn = '';
let fields: { id: string; field_value: unknown }[] = [];
globalThis.fetch = (async (url: string, init: RequestInit) => {
  const path = url.replace('https://services.leadconnectorhq.com', '');
  const call = `${init.method} ${path}`;
  const body = init.body ? JSON.parse(init.body as string) : {};
  calls.push(call);
  if (failOn && call.startsWith(failOn)) return new Response('{}', { status: 500 });
  if (call === 'POST /contacts/c1/tags') tags = [...new Set([...tags, ...body.tags])];
  if (call === 'DELETE /contacts/c1/tags') tags = tags.filter((t) => !body.tags.includes(t));
  if (call === 'PUT /contacts/c1') fields = body.customFields;
  return Response.json({ contact: { id: 'c1', tags } });
}) as typeof fetch;
const sync = (l: Lead) => syncLead({ receivedAt: '2026-12-16T15:00:00.000Z', lead: l });
const priorities = () => tags.filter((t) => t.startsWith('priority:'));

(async () => {
  // Nurture, then hot, then warm: one priority throughout, never downgraded.
  tags = ['VIP client', 'Debt Schedule Submitted'];
  assert.equal(await sync(lead({ priority: 'nurture' })), null);
  assert.deepEqual(priorities(), ['priority:nurture']);
  assert.equal(await sync(lead({ magnetId: 'deal-stress-test', tier: 'tight', priority: 'hot' })), null);
  assert.deepEqual(priorities(), ['priority:hot']);
  calls = [];
  assert.equal(await sync(lead({ priority: 'warm' })), null);
  assert.deepEqual(priorities(), ['priority:hot']);
  assert.ok(!calls.some((c) => c.startsWith('DELETE')), 'nothing to remove');
  // Every unrelated tag survives, and a pile-up from before the fix is cleaned.
  assert.ok(tags.includes('VIP client') && tags.includes('Debt Schedule Submitted') && tags.includes('lm:buyers-kit') && tags.includes('verdict:tight'));
  tags = ['priority:nurture', 'priority:warm', 'priority:hot', 'keep me'];
  await sync(lead({ priority: 'nurture' }));
  assert.deepEqual(tags.filter((t) => /^priority|keep/.test(t)), ['priority:hot', 'keep me']);

  // Failures report their step; the tags and note are in before custom fields run.
  for (const [on, stage] of [['POST /contacts/upsert', 'upsert'], ['GET /contacts/c1', 'tag'], ['POST /contacts/c1/tags', 'tag'], ['POST /contacts/c1/notes', 'note']] as const) {
    failOn = on;
    assert.equal((await sync(lead({})))?.stage, stage);
  }
  failOn = '';

  // Custom fields: none are sent until they have an id, then only known ones.
  const ids = Object.values(LEAD_FIELDS) as { id: string }[];
  const real = ids.map((f) => f.id);
  ids.forEach((f) => (f.id = ''));
  calls = [];
  assert.equal(await sync(lead({})), null);
  assert.ok(!calls.some((c) => c.startsWith('PUT')));
  ids.forEach((f, i) => (f.id = `f${i}`));
  calls = [];
  assert.equal(await sync(lead({})), null);
  assert.equal(calls.at(-1), 'PUT /contacts/c1');
  assert.ok(fields.some((f) => f.id === LEAD_FIELDS.bank_ready_score.id && f.field_value === 70));
  failOn = 'PUT /contacts/c1';
  assert.equal((await sync(lead({})))?.stage, 'fields');
  failOn = '';
  ids.forEach((f, i) => (f.id = real[i]));

  // Field values per magnet. "none" becomes 0; text in a money field never gets through.
  const at = '2026-12-16T15:00:00.000Z';
  const base = { lm_last_magnet: 'bank-ready-score', lm_last_tier: 'almost-there', lm_last_score: '70', lm_last_submitted_at: '2026-12-16' };
  assert.deepEqual(leadFieldValues(lead({}), at), { ...base, bank_ready_score: 70 });
  assert.equal(leadFieldValues(lead({ magnetId: 'sba-roadmap', score: null }), at).lm_last_score, 'none');
  assert.equal(leadFieldValues(lead({ magnetId: 'deal-stress-test', outputs: { healthyPrice: 'none' } }), at).deal_healthy_price, 0);
  assert.equal(leadFieldValues(lead({ magnetId: 'payment-relief-check', phone: '(251) 210-8445', outputs: { totalMonthly: '<b>' } }), at).payment_relief_total_monthly, 0);
  const seller = leadFieldValues(lead({ magnetId: 'seller-financeability', score: null, outputs: { priceLow: 1, priceHigh: 2 } }), at);
  assert.deepEqual([seller.seller_price_low, seller.seller_price_high], [1, 2]);
  const dscr = leadFieldValues(lead({ magnetId: 'dscr-borrowing-power', score: 1.42, outputs: { borrowing_power: 250000 } }), at);
  assert.deepEqual([dscr.dscr, dscr.borrowing_power], [1.42, 250000]);
  const es = leadFieldValues(lead({ magnetId: 'green-card-acquisition-guide', outputs: { language: 'es' } }), at);
  assert.deepEqual([es.lm_language, es.lm_last_magnet], ['es', 'green-card-guide']);

  // The spec's tag names (QA #6).
  const t = (over: Partial<Lead>) => leadTags(lead(over));
  const relief = t({ magnetId: 'payment-relief-check', tier: 'critical', flags: ['mca', 'under-2-years'], phone: '(251) 210-8445' });
  assert.ok(relief.includes('severity:critical') && relief.includes('flag:under-2-years'));
  assert.ok(t({ magnetId: 'deal-stress-test', tier: 'no-cashflow' }).includes('verdict:no-cashflow'));
  assert.deepEqual(t({ magnetId: 'seller-financeability', tier: 'above', flags: ['timeline-1-3yr', 'declining'] }), ['lm:seller-financeability', 'verdict:above', 'priority:warm', 'timeline:1-3yr', 'flag:declining']);
  console.log('lead sync: all checks passed');
})();
