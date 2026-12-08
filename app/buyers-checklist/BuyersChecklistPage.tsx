'use client';

/*
 * The Buyer's Financing Checklist (lead magnet 08). A gated guide: the form
 * comes first (with the optional "where are you" question), then an
 * interactive checklist whose ticks are kept in localStorage, a PDF and the
 * ThankYouPanel. The Deal Stress Test's unlock also unlocks this page in the
 * same browser (the Buyer's Kit; see unlockChecklist).
 */

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Download, Lock } from 'lucide-react';
import MagnetLanding from '@/components/lead-magnets/MagnetLanding';
import LeadCaptureForm from '@/components/lead-magnets/LeadCaptureForm';
import ThankYouPanel from '@/components/lead-magnets/ThankYouPanel';
import Disclaimer from '@/components/lead-magnets/Disclaimer';
import { downloadPdf } from '@/components/lead-magnets/ResultsGate';
import { card, eyebrow, primaryBtn } from '@/components/lead-magnets/ui';
import { track } from '@/lib/lead-magnets/track';
import {
  CHECKLIST_DISCLAIMER,
  ITEM_COUNT,
  MAGNET_ID,
  SECTIONS,
  STAGES,
  checklistReport,
  readSaved,
  stagePriority,
  writeSaved,
  type Saved,
  type Stage
} from '@/lib/lead-magnets/buyers-checklist';

const TIER = 'checklist';

function Gate({ onUnlock }: { onUnlock: (firstName: string) => void }) {
  const [stage, setStage] = useState<Stage | null>(null);

  useEffect(() => {
    track('lm_gate_view', { magnet_id: MAGNET_ID, tier: TIER });
  }, []);

  return (
    <div className="grid gap-6">
      <div className={card}>
        <div className={eyebrow}>What’s inside</div>
        <ul className="m-0 mt-4 grid list-none gap-3 p-0">
          {SECTIONS.map((s) => (
            <li key={s.id} className="flex items-baseline justify-between gap-4 border-b border-line pb-3 last:border-0 last:pb-0">
              <span className="font-heading text-[17px] font-semibold text-ink">{s.heading}</span>
              <span className="shrink-0 text-[14px] text-slate">{s.items.length} items</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={card}>
        <div className="mb-1 flex items-center gap-2 text-blue">
          <Lock className="size-4" aria-hidden="true" />
          <h3 className="m-0! font-heading text-[20px]! font-semibold text-ink">Get your checklist</h3>
        </div>
        <p className="mb-5 text-[15px] leading-relaxed text-slate">
          It opens right here, ready to tick off, with a PDF copy to print.
        </p>
        <LeadCaptureForm
          result={{
            magnetId: MAGNET_ID,
            tier: TIER,
            score: null,
            priority: stagePriority(stage),
            flags: stage ? [`stage-${stage}`] : [],
            outputs: { stage: STAGES.find((s) => s.value === stage)?.label ?? 'Not answered' }
          }}
          submitLabel="Get the Buyer’s Checklist"
          phoneHint="Have a deal in front of you? Add your number and Michael can look at it with you."
          before={
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-2 font-sans text-[14px] font-semibold text-ink">
                Where are you in the process? <span className="font-normal text-slate">(optional)</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {STAGES.map((s) => (
                  <label key={s.value} className="flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-[14.5px] text-ink ring-1 ring-line has-checked:bg-blue/5 has-checked:ring-2 has-checked:ring-blue">
                    <input type="radio" name="lm-stage" className="size-4 accent-blue" checked={stage === s.value} onChange={() => setStage(s.value)} />
                    {s.label}
                  </label>
                ))}
              </div>
            </fieldset>
          }
          onSuccess={(lead) => onUnlock(lead.firstName)}
        />
      </div>
      <Disclaimer text={CHECKLIST_DISCLAIMER} />
    </div>
  );
}

function Checklist({ saved, setSaved, focus }: { saved: Saved; setSaved: (s: Saved) => void; focus: boolean }) {
  const [pdf, setPdf] = useState<'idle' | 'working' | 'error'>('idle');
  const ref = useRef<HTMLDivElement>(null);
  /* Just unlocked: the form that had focus is gone, so move it here. */
  useEffect(() => {
    if (focus) ref.current?.focus();
  }, [focus]);
  const done = saved.checked.filter((id) => SECTIONS.some((s) => s.items.some((i) => i.id === id))).length;

  const toggle = (id: string) =>
    setSaved({ ...saved, checked: saved.checked.includes(id) ? saved.checked.filter((c) => c !== id) : [...saved.checked, id] });

  async function onDownload() {
    setPdf('working');
    try {
      await downloadPdf(checklistReport(), saved.firstName);
      track('lm_pdf_download', { magnet_id: MAGNET_ID, tier: TIER });
      setPdf('idle');
    } catch (e) {
      console.error('[lead-magnets] pdf', e);
      setPdf('error');
    }
  }

  return (
    <div ref={ref} tabIndex={-1} className="grid scroll-mt-28 gap-6 outline-none">
      <a href="/deal-stress-test" className="group flex items-center justify-between gap-4 rounded-[16px] bg-navy-deep px-5 py-4 text-white! no-underline sm:px-6">
        <span>
          <span className="block font-heading text-[17px] font-semibold">Have a specific deal?</span>
          <span className="block text-[14.5px] text-white/75">Stress-test it first: see whether it cash-flows after your loan and your salary.</span>
        </span>
        <ArrowRight className="size-5 shrink-0 text-blue-soft transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </a>

      <div className={card}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className={eyebrow}>Your deal folder</div>
          <span className="text-[14px] text-slate tabular-nums" aria-live="polite">{done} of {ITEM_COUNT} done</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div className="h-full rounded-full bg-blue transition-[width] duration-300" style={{ width: `${(done / ITEM_COUNT) * 100}%` }} />
        </div>
        <p className="m-0 mt-3 text-[13.5px] text-slate">Your ticks are saved in this browser.</p>

        {SECTIONS.map((s) => (
          <fieldset key={s.id} className="m-0 mt-8 border-0 p-0">
            <legend className="font-heading text-[20px] font-semibold text-navy-deep">{s.heading}</legend>
            <p className="m-0 mt-1 mb-4 text-[14.5px] text-slate">{s.intro}</p>
            <div className="grid gap-2">
              {s.items.map((i) => (
                <label key={i.id} className="flex cursor-pointer items-start gap-3 rounded-[12px] p-3 ring-1 ring-line transition-colors hover:bg-paper/60 has-checked:bg-paper/60">
                  <input type="checkbox" className="mt-1 size-5 shrink-0 accent-blue" checked={saved.checked.includes(i.id)} onChange={() => toggle(i.id)} />
                  <span>
                    <span className="block text-[15.5px] font-semibold text-ink">{i.title}</span>
                    <span className="block text-[14px] leading-relaxed text-slate">{i.why}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={primaryBtn} onClick={onDownload} disabled={pdf === 'working'}>
          <Download className="size-4" aria-hidden="true" />
          {pdf === 'working' ? 'Preparing your PDF…' : 'Download the checklist (PDF)'}
        </button>
        {pdf === 'error' && (
          <p role="alert" className="m-0 text-[14px] text-destructive">The PDF couldn’t be created. Please try again.</p>
        )}
      </div>

      <ThankYouPanel
        magnetId={MAGNET_ID}
        tier={TIER}
        bookLabel="Talk through your deal with Michael"
        note="Most deals that die in underwriting die over something on this list that nobody asked about early enough. If you have a business in mind, let’s go through it together before you sign anything."
        secondary={{ label: 'How acquisition loans work', href: '/capital-solutions/business-acquisition-loans' }}
      />
      <Disclaimer text={CHECKLIST_DISCLAIMER} />
    </div>
  );
}

export default function BuyersChecklistPage() {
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
      eyebrow="The Buyer’s Financing Checklist"
      headline={<>The checklist that keeps acquisition deals from dying in underwriting.</>}
      subhead="What lenders will ask you for, what to get from the seller, and the red flags to catch before you’re under LOI."
      bullets={[
        'Everything a lender will ask you for, in one list',
        'What to request from the seller, and why it matters',
        'The red flags that stop deals in underwriting'
      ]}
      startLabel="Get the Buyer’s Checklist"
      // shortcut: borrowed photo; swap for a checklist mockup (~2600x2000) when one exists.
      heroImage="/img/hero/owner-reviewing.webp"
      heroImageAlt="A business owner reviewing figures at their desk"
      toolHeading="Build your deal folder"
      toolIntro={`${ITEM_COUNT} items in three parts. Tick them off as you go.`}
      toolNote="No credit pull."
    >
      {() =>
        saved === null ? null : saved.unlocked ? (
          <Checklist saved={saved} setSaved={setSaved} focus={justUnlocked} />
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
