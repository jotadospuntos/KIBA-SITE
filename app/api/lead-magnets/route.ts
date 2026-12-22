import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyTurnstile } from '@/lib/debt-schedule/turnstile';
import { saveFailedLead, syncLead } from '@/lib/lead-magnets/ghl';
import type { Received } from '@/lib/lead-magnets/ghl';
import { leadSchema, leadTags } from '@/lib/lead-magnets/lead';
import type { Lead } from '@/lib/lead-magnets/lead';
import { MAGNET_ID as BANK_READY, bankReadyOutputs, encodeAnswers, parseAnswers, scoreBankReady } from '@/lib/lead-magnets/bank-ready-score';
import { reportUrl } from '@/lib/lead-magnets/report-link';

/*
 * POST /api/lead-magnets — every magnet's lead capture:
 *   Turnstile -> re-validate (lib/lead-magnets/lead.ts) -> GoHighLevel.
 * A GHL failure still answers ok (the visitor keeps their result); the lead is
 * saved to private Blob for /admin/failed-syncs.
 *
 * MOCK MODE: locally (not on Vercel) with no GHL_PRIVATE_TOKEN, Turnstile and
 * GHL are skipped and the tags are logged instead. Never applies on Vercel.
 *
 * NEVER LOG THE BODY or anything from it (beyond the mock's tags).
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60; // Turnstile + up to 6 GHL calls, 5s each, then the Blob save

const fail = (status: number, message: string) => NextResponse.json({ message }, { status });
const errText = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : 'unknown error');

export async function POST(req: NextRequest) {
  let body: { lead?: unknown; turnstileToken?: unknown; answers?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail(400, 'The form data could not be read.');
  }

  const mock = !process.env.VERCEL && !process.env.GHL_PRIVATE_TOKEN;

  if (!mock) {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null;
    try {
      if (!(await verifyTurnstile(String(body.turnstileToken ?? ''), ip))) {
        return fail(403, 'We couldn’t verify this submission. Please try again.');
      }
    } catch (e) {
      console.error(`[lead-magnets] turnstile - ${errText(e)}`);
      return fail(500, 'Something went wrong on our end.');
    }
  }

  const parsed = leadSchema.safeParse(body.lead);
  if (!parsed.success) return fail(400, 'Some of the information didn’t pass our checks. Please review and try again.');
  let lead: Lead = { ...parsed.data, smsConsent: parsed.data.phone ? parsed.data.smsConsent : false };

  /* Bank-Ready: the score is recomputed from the raw answers, never trusted
     from the browser, and the completed summary rides along as a staff link. */
  if (lead.magnetId === BANK_READY) {
    const answers = parseAnswers(body.answers);
    if (!answers) return fail(400, 'Some of the information didn’t pass our checks. Please review and try again.');
    const r = scoreBankReady(answers);
    const outputs = bankReadyOutputs(answers, r);
    try {
      outputs.completedSummaryPdf = reportUrl(encodeAnswers(answers), lead.firstName);
    } catch (e) {
      console.error(`[lead-magnets] report link - ${errText(e)}`); // the lead still goes through
    }
    lead = { ...lead, tier: r.tier, score: r.score, priority: r.priority, flags: r.flagMca ? ['mca'] : [], outputs };
  }
  const received: Received = { receivedAt: new Date().toISOString(), lead };

  if (mock) {
    console.log(`[lead-magnets] MOCK (no GHL_PRIVATE_TOKEN) - would tag: ${leadTags(lead).join(', ')}`);
    return NextResponse.json({ ok: true, mock: true });
  }

  const failure = await syncLead(received);
  if (failure) {
    const id = randomUUID();
    console.error(`[lead-magnets] ghl ${failure.stage} (${id}) - ${errText(failure.error)}`);
    try {
      await saveFailedLead(id, received, failure.stage);
    } catch (e) {
      console.error(`[lead-magnets] ghl-failed save (${id}) - ${errText(e)}`);
    }
  }
  return NextResponse.json({ ok: true });
}
