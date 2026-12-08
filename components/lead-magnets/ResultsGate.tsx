'use client';

/*
 * ResultsGate — teaser first, full report after lead capture.
 *
 *   locked:   teaser (no email needed) + a blurred, inert preview of the full
 *             report + LeadCaptureForm
 *   unlocked: teaser + full report + PDF download + ThankYouPanel + Disclaimer
 *
 * The PDF is built in the browser (lib/lead-magnets/report-pdf.ts), so it is
 * never stored anywhere. Emailing it is NOT built yet (decided: email comes
 * later), which is why the copy says "unlock" and "download", not "email me".
 * When email exists: send it from the API route and change UNLOCK_COPY.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Download, Lock } from 'lucide-react';
import type { Lead, Report } from '@/lib/lead-magnets/lead';
import { track } from '@/lib/lead-magnets/track';
import type { Lang } from '@/lib/lead-magnets/i18n';
import Disclaimer from './Disclaimer';
import LeadCaptureForm from './LeadCaptureForm';
import type { LeadResult } from './LeadCaptureForm';
import ThankYouPanel from './ThankYouPanel';
import { card, primaryBtn } from './ui';

const UNLOCK_COPY = {
  heading: 'Your full report is ready',
  body: 'Tell us where to find you and your full report opens right here, with a PDF copy to keep.',
  button: 'Unlock my full report'
};

export async function downloadPdf(report: Report, firstName: string, lang: Lang = 'en') {
  const [{ buildReportPdf }, logo, photo] = await Promise.all([
    import('@/lib/lead-magnets/report-pdf'),
    fetch('/img/kiba-logo.png').then((r) => r.arrayBuffer()),
    fetch('/advisors/img/michael-sylkatis.jpg').then((r) => r.arrayBuffer())
  ]);
  const bytes = await buildReportPdf({ report, firstName, logoPng: new Uint8Array(logo), photoJpg: new Uint8Array(photo), lang });
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `KIBA - ${report.magnetName}.pdf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export default function ResultsGate({
  result,
  teaser,
  full,
  report,
  thankYou,
  unlockLabel = UNLOCK_COPY.button,
  phoneHint,
  onUnlock
}: {
  result: LeadResult;
  teaser: ReactNode;
  full: ReactNode;
  report: Report;
  thankYou: { note: string; secondary?: { label: string; href: string }; bookLabel?: string };
  unlockLabel?: string;
  phoneHint?: string;
  onUnlock?: (lead: Lead) => void;
}) {
  const [lead, setLead] = useState<Lead | null>(null);
  const [pdfState, setPdfState] = useState<'idle' | 'working' | 'error'>('idle');
  const fullRef = useRef<HTMLDivElement>(null);

  /* The form that had focus is gone: move it to what it unlocked. */
  useEffect(() => {
    if (lead) fullRef.current?.focus();
  }, [lead]);

  useEffect(() => {
    track('lm_gate_view', { magnet_id: result.magnetId, tier: result.tier });
  }, [result.magnetId, result.tier]);

  async function onDownload() {
    if (!lead) return;
    setPdfState('working');
    try {
      await downloadPdf(report, lead.firstName);
      track('lm_pdf_download', { magnet_id: result.magnetId, tier: result.tier });
      setPdfState('idle');
    } catch (e) {
      console.error('[lead-magnets] pdf', e);
      setPdfState('error');
    }
  }

  return (
    <div className="grid gap-6">
      {teaser}

      {lead ? (
        <>
          {/* Keyed so React never reuses the inert preview div for this one. */}
          <div key="full" ref={fullRef} tabIndex={-1} className={`${card} scroll-mt-28 outline-none`}>{full}</div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={primaryBtn} onClick={onDownload} disabled={pdfState === 'working'}>
              <Download className="size-4" aria-hidden="true" />
              {pdfState === 'working' ? 'Preparing your PDF…' : 'Download my report (PDF)'}
            </button>
            {pdfState === 'error' && (
              <p role="alert" className="m-0 text-[14px] text-destructive">
                The PDF couldn&rsquo;t be created. Please try again.
              </p>
            )}
          </div>
          <ThankYouPanel magnetId={result.magnetId} tier={result.tier} {...thankYou} />
        </>
      ) : (
        <>
          {/* Decorative preview of what unlocks. Inert + hidden from assistive
              tech: the real content arrives after the form. */}
          <div key="preview" className="relative max-h-64 overflow-hidden rounded-[20px]" aria-hidden="true" ref={(el) => el?.setAttribute('inert', '')}>
            <div className={`${card} pointer-events-none select-none blur-[6px]`}>{full}</div>
            <div className="absolute inset-0 bg-gradient-to-b from-white/0 via-white/40 to-white" />
          </div>
          <div className={card}>
            <div className="mb-1 flex items-center gap-2 text-blue">
              <Lock className="size-4" aria-hidden="true" />
              <h3 className="m-0! font-heading text-[20px]! font-semibold text-ink">{UNLOCK_COPY.heading}</h3>
            </div>
            <p className="mb-5 text-[15px] leading-relaxed text-slate">{UNLOCK_COPY.body}</p>
            <LeadCaptureForm result={result} submitLabel={unlockLabel} phoneHint={phoneHint} onSuccess={(l) => { setLead(l); onUnlock?.(l); }} />
          </div>
        </>
      )}

      <Disclaimer />
    </div>
  );
}
