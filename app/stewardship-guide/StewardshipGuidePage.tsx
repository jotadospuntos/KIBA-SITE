'use client';

/*
 * "Should You Borrow? A Steward's Guide to Business Debt" (lead magnet 05).
 * A gated guide like 07: the first FREE_CHAPTERS chapters are open, the rest
 * show locked; the form (with the optional "considering financing?" question)
 * unlocks every chapter, the guide PDF, the five-question worksheet (answers
 * kept in this browser, downloadable as a PDF) and the ThankYouPanel.
 * Workshop mode: ?ref=<code> in WORKSHOP_GROUPS shows "Shared with you by …".
 * All copy is in lib/lead-magnets/stewardship-guide.ts.
 */

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Download, Lock, PenLine } from 'lucide-react';
import MagnetLanding from '@/components/lead-magnets/MagnetLanding';
import LeadCaptureForm from '@/components/lead-magnets/LeadCaptureForm';
import ThankYouPanel from '@/components/lead-magnets/ThankYouPanel';
import Disclaimer from '@/components/lead-magnets/Disclaimer';
import { downloadPdf } from '@/components/lead-magnets/ResultsGate';
import { card, eyebrow, inputClass, primaryBtn } from '@/components/lead-magnets/ui';
import { captureAttribution, track } from '@/lib/lead-magnets/track';
import type { Report } from '@/lib/lead-magnets/lead';
import {
  CHAPTERS,
  FINANCING,
  FREE_CHAPTERS,
  GUIDE_DISCLAIMER,
  MAGNET_ID,
  QUESTIONS,
  TIER,
  WORKSHOP_GROUPS,
  financingPriority,
  guideReport,
  readSaved,
  worksheetReport,
  writeSaved,
  type Block,
  type Financing,
  type Saved
} from '@/lib/lead-magnets/stewardship-guide';

const p = 'm-0 text-[15.5px] leading-relaxed text-ink';

function BlockView({ b }: { b: Block }) {
  if (typeof b === 'string') return <p className={p}>{b}</p>;
  if ('placeholder' in b)
    return (
      <p className="m-0 rounded-[12px] border-2 border-dashed border-blue/40 bg-blue/5 px-4 py-3 text-[14.5px] leading-relaxed text-navy-deep">
        <span className="font-mono text-[12px] font-semibold tracking-[0.08em] text-blue">{b.placeholder}</span> {b.note}
      </p>
    );
  if ('compare' in b)
    return (
      <div className="overflow-x-auto rounded-[14px] ring-1 ring-line">
        <table className="w-full border-collapse text-left text-[14.5px] leading-relaxed">
          <thead>
            <tr className="bg-paper/60">
              <th scope="col" className="w-1/2 px-4 py-3 font-heading text-[15px] font-semibold text-blue">{b.compare.left}</th>
              <th scope="col" className="w-1/2 px-4 py-3 font-heading text-[15px] font-semibold text-slate">{b.compare.right}</th>
            </tr>
          </thead>
          <tbody>
            {b.compare.rows.map(([l, r]) => (
              <tr key={l} className="border-t border-line align-top">
                <td className="px-4 py-3 text-ink">{l}</td>
                <td className="px-4 py-3 text-slate">{r}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  return (
    <div>
      {b.lead && <p className={`${p} mb-2 font-semibold`}>{b.lead}</p>}
      <ul className="m-0 grid list-disc gap-1.5 pl-5 text-[15px] leading-relaxed text-ink marker:text-blue">
        {b.list.map((li) => (
          <li key={li}>{li}</li>
        ))}
      </ul>
    </div>
  );
}

function ChapterView({ i }: { i: number }) {
  const c = CHAPTERS[i];
  return (
    <section className="bg-transparent! p-0!">
      <h3 className="m-0! font-heading text-[22px]! font-semibold text-navy-deep">
        <span className="text-blue tabular-nums">{i + 1}.</span> {c.title}
      </h3>
      <div className="mt-3 grid gap-3">
        {c.blocks.map((b, j) => (
          <BlockView key={j} b={b} />
        ))}
      </div>
      {c.link && (
        <a href={c.link.href} className="mt-4 inline-flex items-center gap-1 text-[15px] font-semibold text-blue! underline-offset-4 hover:underline">
          {c.link.label} <ArrowRight className="size-3.5" aria-hidden="true" />
        </a>
      )}
    </section>
  );
}

function Gate({ group, onUnlock }: { group: string | null; onUnlock: (firstName: string) => void }) {
  const [financing, setFinancing] = useState<Financing | null>(null);
  useEffect(() => {
    track('lm_gate_view', { magnet_id: MAGNET_ID, tier: TIER });
  }, []);

  return (
    <div className="grid gap-6">
      <div className={card}>
        <div className={`${eyebrow} mb-5`}>Preview: the first {FREE_CHAPTERS} chapters</div>
        <div className="grid gap-8">
          {CHAPTERS.slice(0, FREE_CHAPTERS).map((c, i) => (
            <ChapterView key={c.id} i={i} />
          ))}
        </div>
        <ol start={FREE_CHAPTERS + 1} className="m-0 mt-8 grid list-none gap-2 p-0">
          {CHAPTERS.slice(FREE_CHAPTERS).map((c, i) => (
            <li key={c.id} className="flex items-center gap-3 rounded-[12px] px-4 py-3 ring-1 ring-line">
              <Lock className="size-4 shrink-0 text-slate" aria-hidden="true" />
              <span className="text-[15px] font-semibold text-slate">
                {FREE_CHAPTERS + i + 1}. {c.title}
              </span>
              <span className="sr-only">(in the full guide)</span>
            </li>
          ))}
        </ol>
      </div>
      <div className={card}>
        <div className="mb-1 flex items-center gap-2 text-blue">
          <Lock className="size-4" aria-hidden="true" />
          <h3 className="m-0! font-heading text-[20px]! font-semibold text-ink">Get the full guide</h3>
        </div>
        <p className="mb-5 text-[15px] leading-relaxed text-slate">
          All eleven chapters, a PDF to keep or print, and the Borrowing Decision Worksheet: five questions you can answer here and download.
        </p>
        <LeadCaptureForm
          result={{
            magnetId: MAGNET_ID,
            tier: TIER,
            score: null,
            priority: financingPriority(financing),
            flags: financing ? [`financing-${financing === 'soon' ? '0-3mo' : financing}`] : [],
            outputs: {
              consideringFinancing: FINANCING.find((f) => f.value === financing)?.label ?? 'Not answered',
              ...(group ? { workshopGroup: group } : {})
            }
          }}
          submitLabel="Get the Free Guide"
          phoneHint="Weighing a loan right now? Add your number and Michael can talk it through with you."
          before={
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-2 font-sans text-[14px] font-semibold text-ink">
                Are you currently considering financing? <span className="font-normal text-slate">(optional)</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {FINANCING.map((f) => (
                  <label key={f.value} className="flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-[14.5px] text-ink ring-1 ring-line has-checked:bg-blue/5 has-checked:ring-2 has-checked:ring-blue">
                    <input type="radio" name="lm-financing" className="size-4 accent-blue" checked={financing === f.value} onChange={() => setFinancing(f.value)} />
                    {f.label}
                  </label>
                ))}
              </div>
            </fieldset>
          }
          onSuccess={(lead) => onUnlock(lead.firstName)}
        />
      </div>
      <Disclaimer text={GUIDE_DISCLAIMER} />
    </div>
  );
}

function PdfButton({ label, report, firstName }: { label: string; report: () => Report; firstName: string }) {
  const [state, setState] = useState<'idle' | 'working' | 'error'>('idle');
  async function onClick() {
    setState('working');
    try {
      await downloadPdf(report(), firstName);
      track('lm_pdf_download', { magnet_id: MAGNET_ID, tier: TIER });
      setState('idle');
    } catch (e) {
      console.error('[lead-magnets] pdf', e);
      setState('error');
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className={primaryBtn} onClick={onClick} disabled={state === 'working'}>
        <Download className="size-4" aria-hidden="true" />
        {state === 'working' ? 'Preparing your PDF…' : label}
      </button>
      {state === 'error' && (
        <p role="alert" className="m-0 text-[14px] text-destructive">The PDF couldn’t be created. Please try again.</p>
      )}
    </div>
  );
}

function Unlocked({ saved, setSaved, focus }: { saved: Saved; setSaved: (s: Saved) => void; focus: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  /* Just unlocked: the form that had focus is gone, so move it here. */
  useEffect(() => {
    if (focus) ref.current?.focus();
  }, [focus]);

  return (
    <div ref={ref} tabIndex={-1} className="grid scroll-mt-28 gap-6 outline-none">
      <div className={card}>
        <div className={`${eyebrow} mb-5`}>The full guide</div>
        <div className="grid gap-10">
          {CHAPTERS.map((c, i) => (
            <ChapterView key={c.id} i={i} />
          ))}
        </div>
        <div className="mt-8">
          <PdfButton label="Download the guide (PDF)" report={guideReport} firstName={saved.firstName} />
        </div>
      </div>

      <div id="worksheet" className={`${card} scroll-mt-28`}>
        <div className="mb-1 flex items-center gap-2 text-blue">
          <PenLine className="size-4" aria-hidden="true" />
          <h3 className="m-0! font-heading text-[20px]! font-semibold text-ink">Borrowing Decision Worksheet</h3>
        </div>
        <p className="m-0 mb-6 text-[14.5px] leading-relaxed text-slate">
          Your answers are saved in this browser only; nothing is sent to us. Download them as a PDF to share with the people you’re asking for
          counsel. Blank answers print with lines to write on.
        </p>
        <div className="grid gap-6">
          {QUESTIONS.map((q, i) => (
            <div key={q.id}>
              <label htmlFor={`ws-${q.id}`} className="block font-heading text-[16.5px] font-semibold text-navy-deep">
                {i + 1}. {q.q}
              </label>
              <p id={`ws-${q.id}-hint`} className="m-0 mt-1 mb-2 text-[14px] text-slate">{q.prompt}</p>
              <textarea
                id={`ws-${q.id}`}
                aria-describedby={`ws-${q.id}-hint`}
                rows={4}
                maxLength={2000}
                className={`${inputClass} h-auto! resize-y py-3!`}
                value={saved.answers[q.id] ?? ''}
                onChange={(e) => setSaved({ ...saved, answers: { ...saved.answers, [q.id]: e.target.value } })}
              />
            </div>
          ))}
        </div>
        <div className="mt-8">
          <PdfButton label="Download my worksheet (PDF)" report={() => worksheetReport(saved.answers)} firstName={saved.firstName} />
        </div>
      </div>

      <ThankYouPanel
        magnetId={MAGNET_ID}
        tier={TIER}
        bookLabel="Talk it through with Michael"
        note="If you’re weighing a loan right now, I’d be glad to look at it with you, including whether now is the right time at all. No pressure and no credit pull, just an honest second opinion."
        secondary={{ label: 'Check your DSCR', href: '/dscr-calculator' }}
      />
      <Disclaimer text={GUIDE_DISCLAIMER} />
    </div>
  );
}

export default function StewardshipGuidePage() {
  /* null until mounted: the saved state only exists in the browser. */
  const [saved, setSavedState] = useState<Saved | null>(null);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const [group, setGroup] = useState<string | null>(null);
  useEffect(() => {
    setSavedState(readSaved());
    /* The same ref (latest link wins) that becomes the ref:<code> tag. */
    const ref = captureAttribution().ref;
    setGroup((ref && WORKSHOP_GROUPS[ref]) || null);
  }, []);
  const setSaved = (s: Saved) => {
    setSavedState(s);
    writeSaved(s);
  };

  return (
    <MagnetLanding
      magnetId={MAGNET_ID}
      eyebrow={group ? `Shared with you by ${group}` : 'Free guide'}
      headline={<>Should you borrow? A steward’s guide to business debt.</>}
      subhead="When debt builds a business, when it breaks one, and five questions to answer before you sign anything."
      bullets={[
        'How to tell wise debt from dangerous debt, side by side',
        'Sizing a loan so it serves the business, in plain English',
        'A five-question worksheet to answer before you sign'
      ]}
      startLabel="Get the Free Guide"
      // shortcut: borrowed photo; swap for a guide cover mockup (~2600x2000) when one exists.
      heroImage="/img/hero/owner-reviewing.webp"
      heroImageAlt="A business owner at a laptop, hand to chin, thinking a decision through"
      toolHeading="A Steward’s Guide to Business Debt"
      toolIntro="The first two chapters are open. Get the full guide and the worksheet with your name and email."
      toolNote="No credit pull."
    >
      {() =>
        saved === null ? null : saved.unlocked ? (
          <Unlocked saved={saved} setSaved={setSaved} focus={justUnlocked} />
        ) : (
          <Gate
            group={group}
            onUnlock={(firstName) => {
              setJustUnlocked(true);
              setSaved({ ...saved, unlocked: true, firstName });
            }}
          />
        )
      }
    </MagnetLanding>
  );
}
