import 'server-only';
import { get, put } from '@vercel/blob';
import { GHL_LOCATION_ID, ghl } from '@/lib/debt-schedule/ghl';
import type { GhlError } from '@/lib/debt-schedule/ghl';
import { leadTags } from './lead';
import type { Lead } from './lead';

/*
 * SERVER-ONLY. Same token, location and three steps as the debt schedule
 * (lib/debt-schedule/ghl.ts): upsert by email, add tags (separate call, so the
 * contact's existing tags are kept), add a note.
 *
 * No custom fields yet: each needs creating in GHL first, and its id added
 * here. Until then the note carries every output and the attribution.
 *
 * If GHL fails, the lead is saved to private Blob with a ghl-failed.json
 * marker, shown on /admin/failed-syncs with Retry (swept after 45 days).
 */

export const PREFIX = 'lead-magnets/';

export type Received = { receivedAt: string; lead: Lead };

function note({ lead, receivedAt }: Received) {
  const a = lead.attribution;
  return [
    `Lead magnet: ${lead.magnetId} — tier ${lead.tier}${lead.score === null ? '' : `, score ${lead.score}`} (${lead.priority})`,
    ...(lead.flags.length ? [`Flags: ${lead.flags.join(', ')}`] : []),
    '',
    'Results:',
    ...Object.entries(lead.outputs).map(([k, v]) => `• ${k}: ${v}`),
    '',
    `Phone: ${lead.phone || '—'}`,
    lead.phone
      ? lead.smsConsent
        ? `SMS consent: YES, given on the ${lead.magnetId} form at ${receivedAt}`
        : 'SMS consent: not given — do not text'
      : '',
    '',
    'Source:',
    ...Object.entries(a).map(([k, v]) => `• ${k}: ${v}`),
    `• submitted: ${receivedAt}`
  ].join('\n');
}

export async function syncLead(received: Received): Promise<{ stage: GhlError['stage']; error: unknown } | null> {
  const { lead } = received;
  let stage: GhlError['stage'] = 'upsert';
  try {
    const json = await ghl('upsert', '/contacts/upsert', {
      locationId: GHL_LOCATION_ID,
      firstName: lead.firstName,
      email: lead.email,
      ...(lead.phone ? { phone: lead.phone } : {}),
      source: `lead-magnet:${lead.magnetId}`
    });
    const contactId = (json.contact as { id?: string } | undefined)?.id;
    if (!contactId) return { stage, error: new Error('GoHighLevel upsert returned no contact id') };
    stage = 'tag';
    await ghl('tag', `/contacts/${contactId}/tags`, { tags: leadTags(lead) });
    stage = 'note';
    await ghl('note', `/contacts/${contactId}/notes`, { body: note(received) });
    return null;
  } catch (error) {
    return { stage, error };
  }
}

const opts = { access: 'private' as const, addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' };

/* Only called when the sync failed: the saved lead is what Retry replays. */
export async function saveFailedLead(id: string, received: Received, stage: string) {
  await put(`${PREFIX}${id}/submission.json`, JSON.stringify(received), opts);
  await put(`${PREFIX}${id}/ghl-failed.json`, JSON.stringify({ at: new Date().toISOString(), stage }), opts);
}

export async function readFailedLead(id: string): Promise<Received | null> {
  const result = await get(`${PREFIX}${id}/submission.json`, { access: 'private' });
  return result && result.statusCode === 200 ? new Response(result.stream).json() : null;
}
