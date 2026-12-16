import 'server-only';
import { get, put } from '@vercel/blob';
import { GHL_LOCATION_ID, ghl } from '@/lib/debt-schedule/ghl';
import type { GhlError } from '@/lib/debt-schedule/ghl';
import { LEAD_FIELDS, leadFieldValues } from './ghl-fields';
import type { LeadField } from './ghl-fields';
import { PRIORITIES, highestPriority, leadTags } from './lead';
import type { Lead } from './lead';

/*
 * SERVER-ONLY. Same token and location as the debt schedule
 * (lib/debt-schedule/ghl.ts): upsert by email, tags (separate calls, so the
 * contact's existing tags are kept), a note, then the custom fields in
 * ghl-fields.ts. Fields go last so a problem with them can't cost us the
 * contact, tags or note; a field with no id yet is skipped.
 *
 * ONE priority: tag per contact: the existing tags are read first and the
 * highest wins, so a hot lead who later downloads a guide stays hot. Only the
 * winner is ever added, so no workflow fires on a priority that then goes away.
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
    const { contact } = (await ghl('tag', `/contacts/${contactId}`, undefined, 'GET')) as { contact?: { tags?: string[] } };
    const existing = contact?.tags ?? [];
    const priority = highestPriority(existing, lead.priority);
    await ghl('tag', `/contacts/${contactId}/tags`, { tags: leadTags({ ...lead, priority }) });
    const outranked = PRIORITIES.filter((p) => p !== priority && existing.includes(`priority:${p}`)).map((p) => `priority:${p}`);
    if (outranked.length) await ghl('tag', `/contacts/${contactId}/tags`, { tags: outranked }, 'DELETE');
    stage = 'note';
    await ghl('note', `/contacts/${contactId}/notes`, { body: note(received) });
    stage = 'fields';
    const customFields = Object.entries(leadFieldValues(lead, received.receivedAt))
      .map(([k, field_value]) => ({ id: LEAD_FIELDS[k as LeadField].id as string, field_value }))
      .filter((f) => f.id);
    if (customFields.length) await ghl('fields', `/contacts/${contactId}`, { customFields }, 'PUT');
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
