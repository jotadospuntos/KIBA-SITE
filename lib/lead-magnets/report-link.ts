import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { secret } from '@/lib/debt-schedule/env';
import { SITE_URL } from '@/lib/site';

/*
 * SERVER-ONLY. The "completed summary" link in a Bank-Ready lead's GHL note.
 * It carries the answers (compact codes, see encodeAnswers) and the first name,
 * and /api/lead-magnets/report rebuilds the PDF from them on demand: nothing is
 * stored, so there is no Blob file to retain or sweep. Same key as the other
 * staff links, prefixed so no other link's signature can validate here.
 * Links use SITE_URL (a preview origin would be a dead link on the contact).
 */

const PREFIX = 'bank-ready-report';
export const REPORT_LINK_DAYS = 180;

const sign = (a: string, n: string, exp: number) =>
  createHmac('sha256', secret('DEBT_SCHEDULE_LINK_SECRET')).update(`${PREFIX}.${a}.${n}.${exp}`).digest('base64url');

export function reportUrl(answersCode: string, firstName: string, now = Date.now()): string {
  const exp = now + REPORT_LINK_DAYS * 86_400_000;
  const url = new URL('/api/lead-magnets/report', SITE_URL);
  url.searchParams.set('a', answersCode);
  url.searchParams.set('n', firstName);
  url.searchParams.set('exp', String(exp));
  url.searchParams.set('sig', sign(answersCode, firstName, exp));
  return url.toString();
}

/* { answers code, first name } if genuine and current, else null. */
export function verifyReportLink(params: URLSearchParams): { a: string; n: string } | null {
  const a = params.get('a') ?? '';
  const n = params.get('n') ?? '';
  const exp = Number(params.get('exp'));
  const sig = params.get('sig') ?? '';
  if (!a || !Number.isFinite(exp) || exp < Date.now()) return null;
  const expected = Buffer.from(sign(a, n, exp));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return { a, n };
}
