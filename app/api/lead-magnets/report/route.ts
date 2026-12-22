import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { NextRequest } from 'next/server';
import { buildBankReadyReport, decodeAnswers } from '@/lib/lead-magnets/bank-ready-score';
import { verifyReportLink } from '@/lib/lead-magnets/report-link';
import { buildReportPdf } from '@/lib/lead-magnets/report-pdf';

/*
 * GET /api/lead-magnets/report?a&n&exp&sig — the staff link in a Bank-Ready
 * lead's GHL note. Rebuilds the completed summary PDF from the signed answers,
 * for the team to send after the discovery call and documents. A bad link gets
 * a bare 404. The two images are traced in via next.config.js.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const notFound = () =>
  new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

export async function GET(req: NextRequest) {
  let link: ReturnType<typeof verifyReportLink>;
  try {
    link = verifyReportLink(req.nextUrl.searchParams);
  } catch (e) {
    console.error(`[lead-magnets] report link - ${e instanceof Error ? e.message : 'unknown error'}`);
    return notFound();
  }
  const answers = link && decodeAnswers(link.a);
  if (!link || !answers) return notFound();

  const pub = (p: string) => readFile(path.join(process.cwd(), 'public', p));
  const [logo, photo] = await Promise.all([pub('img/kiba-logo.png'), pub('advisors/img/michael-sylkatis.jpg')]);
  const bytes = await buildReportPdf({ report: buildBankReadyReport(answers), firstName: link.n, logoPng: logo, photoJpg: photo });

  return new Response(bytes as BlobPart, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="KIBA - Bank-Ready Summary.pdf"',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex'
    }
  });
}
