/*
 * npx tsx --env-file=.env.local scripts/ghl-lead-fields.ts [--create]
 * Compares lib/lead-magnets/ghl-fields.ts with the custom fields in GoHighLevel.
 * --create adds the missing ones. Never edits or deletes a field, never touches contacts.
 */
import { GHL_LOCATION_ID } from '../lib/debt-schedule/ghl';
import { LEAD_FIELDS } from '../lib/lead-magnets/ghl-fields';

const url = `https://services.leadconnectorhq.com/locations/${GHL_LOCATION_ID}/customFields`;
const headers = { Authorization: `Bearer ${process.env.GHL_PRIVATE_TOKEN}`, Version: '2021-07-28', Accept: 'application/json', 'Content-Type': 'application/json' };
type Field = { id: string; name: string; fieldKey: string; dataType: string };

async function call(init?: RequestInit) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(10_000), ...init });
  if (!res.ok) throw new Error(`GoHighLevel answered HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

(async () => {
  const existing = ((await call()) as { customFields: Field[] }).customFields;
  let bad = 0;
  for (const [key, want] of Object.entries(LEAD_FIELDS)) {
    let f = existing.find((x) => x.fieldKey === `contact.${key}`);
    if (!f && process.argv.includes('--create')) {
      f = ((await call({ method: 'POST', body: JSON.stringify({ name: want.name, dataType: want.type, model: 'contact' }) })) as { customField: Field }).customField;
    }
    const ok = f && f.id === want.id && f.dataType === want.type && f.fieldKey === `contact.${key}`;
    if (!ok) bad++;
    console.log(ok ? 'ok     ' : f ? 'UPDATE ' : 'MISSING', key, f ? `id ${f.id} ${f.dataType} ${f.fieldKey}` : '');
  }
  console.log(bad ? `${bad} field(s) need attention: create them or paste the ids into ghl-fields.ts` : 'all fields match');
  process.exitCode = bad ? 1 : 0;
})();
