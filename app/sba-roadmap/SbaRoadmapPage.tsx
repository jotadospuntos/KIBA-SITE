'use client';

/*
 * The SBA Roadmap (lead magnet 04). A gated guide, built like the Buyer's
 * Checklist (08): the first FREE_STAGES roadmap stages are open, the rest are
 * locked until the form (with the optional "when are you applying" question).
 * After unlock: the full interactive roadmap, the delays list, a document
 * checklist whose ticks live in localStorage, two PDFs and the ThankYouPanel.
 * The 5-email course is a GHL workflow on the lm:sba-roadmap tag (draft copy in
 * docs/lead-magnets/content/04-emails.md).
 */

import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, Download, Lock } from 'lucide-react';
import MagnetLanding from '@/components/lead-magnets/MagnetLanding';
import LeadCaptureForm from '@/components/lead-magnets/LeadCaptureForm';
import ThankYouPanel from '@/components/lead-magnets/ThankYouPanel';
import Disclaimer from '@/components/lead-magnets/Disclaimer';
import { downloadPdf } from '@/components/lead-magnets/ResultsGate';
import { card, eyebrow, primaryBtn } from '@/components/lead-magnets/ui';
import { track } from '@/lib/lead-magnets/track';
import type { Report } from '@/lib/lead-magnets/lead';
import {
  DELAYS,
  FREE_STAGES,
  ITEM_COUNT,
  MAGNET_ID,
  ROADMAP_DISCLAIMER,
  SECTIONS,
  STAGES,
  TIMING,
  checklistReport,
  readSaved,
  roadmapReport,
  timingPriority,
  writeSaved,
  type Link,
  type Saved,
  type Stage,
  type Timing
} from '@/lib/lead-magnets/sba-roadmap';

const TIER = 'roadmap';

const linkClass = 'inline-flex items-center gap-1 text-[14.5px] font-semibold text-blue! underline-offset-4 hover:underline';
const ExtLink = ({ l }: { l: Link }) => (
  <a href={l.href} className={linkClass} {...(l.newTab ? { target: '_blank', rel: 'noopener' } : {})}>
    {l.label} <ArrowRight className="size-3.5" aria-hidden="true" />
  </a>
);

function StageDetail({ s }: { s: Stage }) {
  return (
    <div className="grid gap-4 rounded-[16px] bg-paper/60 p-5 ring-1 ring-line sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="m-0! font-heading text-[18px]! font-semibold text-navy-deep">{s.title}</h4>
        <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-slate">Typically {s.duration}</span>
      </div>
      <p className="m-0 text-[15px] leading-relaxed text-ink">{s.happens}</p>
      <div>
        <div className="text-[13px] font-semibold uppercase tracking-[0.08em] text-blue">What you do</div>
        <p className="m-0 mt-1 text-[15px] leading-relaxed text-ink">{s.you}</p>
      </div>
      <div className="flex gap-3 rounded-[12px] bg-white p-4 ring-1 ring-line">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
        <p className="m-0 text-[14.5px] leading-relaxed text-ink">
          <span className="font-semibold">Where deals get stuck: </span>
          {s.stuck}
        </p>
      </div>
      {s.links && (
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {s.links.map((l) => (
            <ExtLink key={l.href} l={l} />
          ))}
        </div>
      )}
    </div>
  );
}

/* Vertical on phones (details open under the stage), a row of seven on
   desktop (details open below the row). Stages from `open` on are locked. */
function Roadmap({ open }: { open: number }) {
  const [sel, setSel] = useState<number | null>(0);
  return (
    <div>
      <div className="relative">
        <div className="absolute top-5 bottom-5 left-5 w-0.5 bg-line lg:hidden" aria-hidden="true" />
        <div className="absolute top-5 right-[7%] left-[7%] hidden h-0.5 bg-line lg:block" aria-hidden="true" />
        <ol className="relative m-0 grid list-none gap-5 p-0 lg:grid-cols-7 lg:gap-2">
          {STAGES.map((s, i) => {
            const locked = i >= open;
            const selected = sel === i;
            const dot = (
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-full font-heading text-[15px] font-semibold ring-4 ring-white ${
                  locked ? 'bg-line text-slate' : selected ? 'bg-blue text-white' : 'bg-navy-deep text-white'
                }`}
              >
                {locked ? <Lock className="size-4" aria-hidden="true" /> : i + 1}
              </span>
            );
            const label = (
              <span className="min-w-0 lg:text-center">
                <span className={`block font-heading text-[16px] leading-snug font-semibold lg:text-[14.5px] ${locked ? 'text-slate' : 'text-ink'}`}>
                  <span className="sr-only">Stage {i + 1}: </span>
                  {s.title}
                </span>
                <span className="block text-[13px] text-slate">{locked ? 'In the full roadmap' : s.duration}</span>
              </span>
            );
            const row = 'flex items-center gap-4 lg:flex-col lg:items-center lg:gap-2';
            return (
              <li key={s.id}>
                {locked ? (
                  <div className={row}>
                    {dot}
                    {label}
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-expanded={selected}
                    onClick={() => setSel(selected ? null : i)}
                    className={`${row} w-full! rounded-[12px]! bg-transparent p-0! text-left! font-normal! text-[16px]! hover:[&_span]:text-navy-deep`}
                  >
                    {dot}
                    {label}
                  </button>
                )}
                {selected && !locked && (
                  <div className="mt-3 pl-14 lg:hidden">
                    <StageDetail s={s} />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {sel !== null && sel < open && (
        <div className="mt-6 hidden lg:block">
          <StageDetail s={STAGES[sel]} />
        </div>
      )}
    </div>
  );
}

function Gate({ onUnlock }: { onUnlock: (firstName: string) => void }) {
  const [timing, setTiming] = useState<Timing | null>(null);
  useEffect(() => {
    track('lm_gate_view', { magnet_id: MAGNET_ID, tier: TIER });
  }, []);

  return (
    <div className="grid gap-6">
      <div className={card}>
        <div className={eyebrow}>Preview: the first {FREE_STAGES} stages</div>
        <div className="mt-5">
          <Roadmap open={FREE_STAGES} />
        </div>
      </div>
      {/* Same id as the unlocked checklist, so stage 2's "Open the document checklist" lands on the form. */}
      <div id="sba-checklist" className={`${card} scroll-mt-28`}>
        <div className="mb-1 flex items-center gap-2 text-blue">
          <Lock className="size-4" aria-hidden="true" />
          <h3 className="m-0! font-heading text-[20px]! font-semibold text-ink">Unlock the full roadmap</h3>
        </div>
        <p className="mb-5 text-[15px] leading-relaxed text-slate">
          All seven stages, the {ITEM_COUNT}-item document checklist you can tick off, the 7 things that delay closing, printable PDFs, and a
          short five-day email course from Michael.
        </p>
        <LeadCaptureForm
          result={{
            magnetId: MAGNET_ID,
            tier: TIER,
            score: null,
            priority: timingPriority(timing),
            flags: timing ? [`apply-${timing}`] : [],
            outputs: { applyTiming: TIMING.find((t) => t.value === timing)?.label ?? 'Not answered' }
          }}
          submitLabel="Get the SBA Roadmap"
          phoneHint="Getting ready to apply? Add your number and Michael can walk you through it."
          before={
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-2 font-sans text-[14px] font-semibold text-ink">
                When are you hoping to apply? <span className="font-normal text-slate">(optional)</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {TIMING.map((t) => (
                  <label key={t.value} className="flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-[14.5px] text-ink ring-1 ring-line has-checked:bg-blue/5 has-checked:ring-2 has-checked:ring-blue">
                    <input type="radio" name="lm-timing" className="size-4 accent-blue" checked={timing === t.value} onChange={() => setTiming(t.value)} />
                    {t.label}
                  </label>
                ))}
              </div>
            </fieldset>
          }
          onSuccess={(lead) => onUnlock(lead.firstName)}
        />
      </div>
      <Disclaimer text={ROADMAP_DISCLAIMER} />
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
  const done = saved.checked.filter((id) => SECTIONS.some((s) => s.items.some((i) => i.id === id))).length;
  const toggle = (id: string) =>
    setSaved({ ...saved, checked: saved.checked.includes(id) ? saved.checked.filter((c) => c !== id) : [...saved.checked, id] });

  return (
    <div ref={ref} tabIndex={-1} className="grid scroll-mt-28 gap-6 outline-none">
      <div className={card}>
        <div className={eyebrow}>The roadmap</div>
        <p className="m-0 mt-2 mb-6 text-[14.5px] text-slate">Select a stage to see what happens, what you do, and where deals get stuck.</p>
        <Roadmap open={STAGES.length} />
        <div className="mt-6">
          <PdfButton label="Download the roadmap (1-page PDF)" report={roadmapReport} firstName={saved.firstName} />
        </div>
      </div>

      <div className={card}>
        <div className={eyebrow}>7 things that delay closing</div>
        <ol className="m-0 mt-4 grid list-none gap-3 p-0 sm:grid-cols-2">
          {DELAYS.map((d, i) => (
            <li key={d.title} className="flex gap-3">
              <span className="font-heading text-[15px] font-semibold text-blue tabular-nums">{i + 1}.</span>
              <span>
                <span className="block text-[15.5px] font-semibold text-ink">{d.title}</span>
                <span className="block text-[14px] leading-relaxed text-slate">{d.why}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div id="sba-checklist" className={`${card} scroll-mt-28`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className={eyebrow}>Your document checklist</div>
          <span className="text-[14px] text-slate tabular-nums" aria-live="polite">{done} of {ITEM_COUNT} ready</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div className="h-full rounded-full bg-blue transition-[width] duration-300" style={{ width: `${(done / ITEM_COUNT) * 100}%` }} />
        </div>
        <p className="m-0 mt-3 text-[13.5px] text-slate">Your ticks are saved in this browser. Your lender will confirm its exact list.</p>

        {SECTIONS.map((s) => (
          <fieldset key={s.id} className="m-0 mt-8 border-0 p-0">
            <legend className="mb-4 font-heading text-[20px] font-semibold text-navy-deep">{s.heading}</legend>
            <div className="grid gap-2">
              {s.items.map((i) => (
                <div key={i.id} className="rounded-[12px] ring-1 ring-line transition-colors hover:bg-paper/60 has-checked:bg-paper/60">
                  <label className="flex cursor-pointer items-start gap-3 p-3">
                    <input type="checkbox" className="mt-1 size-5 shrink-0 accent-blue" checked={saved.checked.includes(i.id)} onChange={() => toggle(i.id)} />
                    <span>
                      <span className="block text-[15.5px] font-semibold text-ink">{i.title}</span>
                      <span className="block text-[14px] leading-relaxed text-slate">{i.why}</span>
                    </span>
                  </label>
                  {/* Outside the label, so following the link doesn't tick the box. */}
                  {i.link && (
                    <div className="-mt-1 pb-3 pl-11">
                      <ExtLink l={i.link} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </fieldset>
        ))}
        <div className="mt-8">
          <PdfButton label="Download the checklist (PDF)" report={checklistReport} firstName={saved.firstName} />
        </div>
      </div>

      <ThankYouPanel
        magnetId={MAGNET_ID}
        tier={TIER}
        bookLabel="Walk through your SBA plan with Michael"
        note="Most SBA delays aren’t about whether a business qualifies. They’re about a file that wasn’t ready when the lender opened it. If you’re planning to apply, let’s look at where you stand before the clock starts."
        secondary={{ label: 'How SBA loans work', href: '/capital-solutions/sba-loans' }}
      />
      <Disclaimer text={ROADMAP_DISCLAIMER} />
    </div>
  );
}

export default function SbaRoadmapPage() {
  /* null until mounted: the saved state only exists in the browser. */
  const [saved, setSavedState] = useState<Saved | null>(null);
  const [justUnlocked, setJustUnlocked] = useState(false);
  useEffect(() => setSavedState(readSaved()), []);
  const setSaved = (s: Saved) => {
    setSavedState(s);
    writeSaved(s);
  };

  return (
    <MagnetLanding
      magnetId={MAGNET_ID}
      eyebrow="The SBA Roadmap"
      headline={<>The SBA process doesn’t have to feel impossible. Here’s the map.</>}
      subhead="Every stage from first conversation to funding, the documents you’ll need, and where deals get stuck — from an advisor who’s guided owners through it for 25+ years."
      bullets={[
        'All seven stages, with what you do at each one',
        'A document checklist you can tick off as you go',
        'The 7 things that delay closing, and how to avoid them'
      ]}
      startLabel="Get the SBA Roadmap"
      // shortcut: borrowed photo; swap for a roadmap mockup (~2600x2000) when one exists.
      heroImage="/img/hero/advisor-client-review.webp"
      heroImageAlt="An advisor and a business owner going through options together over a laptop"
      toolHeading="The SBA Roadmap"
      toolIntro="The first two stages are open. Unlock the rest, plus the checklist, with your name and email."
      toolNote="No credit pull."
    >
      {() =>
        saved === null ? null : saved.unlocked ? (
          <Unlocked saved={saved} setSaved={setSaved} focus={justUnlocked} />
        ) : (
          <Gate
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
