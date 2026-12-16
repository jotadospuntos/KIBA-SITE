'use client';

/*
 * "Buying a US Business as a Green Card Holder" (lead magnet 07), any language.
 * A gated guide like 04/08: chapter 1 is open and the other titles show locked;
 * the form (with the optional "are you looking at a business" question)
 * unlocks every chapter, a PDF in the page's language and the ThankYouPanel.
 * All copy is in lib/lead-magnets/green-card-guide/<lang>.ts.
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
import { UI, type Lang } from '@/lib/lead-magnets/i18n';
import {
  FREE_SECTIONS,
  GUIDES,
  MAGNET_ID,
  TIER,
  guideReport,
  lookingPriority,
  storageKey,
  type GuideContent,
  type Looking
} from '@/lib/lead-magnets/green-card-guide';

type Saved = { unlocked: boolean; firstName: string };

function readSaved(lang: Lang): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(storageKey(lang)) ?? '{}') as Partial<Saved>;
    return { unlocked: s.unlocked === true, firstName: typeof s.firstName === 'string' ? s.firstName : '' };
  } catch {
    return { unlocked: false, firstName: '' };
  }
}

function Chapter({ g, i }: { g: GuideContent; i: number }) {
  const s = g.sections[i];
  return (
    <section className="bg-transparent! p-0!">
      <h3 className="m-0! font-heading text-[22px]! font-semibold text-navy-deep">
        <span className="text-blue tabular-nums">{i + 1}.</span> {s.title}
      </h3>
      <div className="mt-3 grid gap-3">
        {s.blocks.map((b, j) =>
          typeof b === 'string' ? (
            <p key={j} className="m-0 text-[15.5px] leading-relaxed text-ink">{b}</p>
          ) : (
            <div key={j}>
              {b.lead && <p className="m-0 mb-2 text-[15.5px] leading-relaxed font-semibold text-ink">{b.lead}</p>}
              <ul className="m-0 grid list-disc gap-1.5 pl-5 text-[15px] leading-relaxed text-ink marker:text-blue">
                {b.list.map((li) => (
                  <li key={li}>{li}</li>
                ))}
              </ul>
            </div>
          )
        )}
      </div>
      {s.link && (
        <a href={s.link.href} className="mt-4 inline-flex items-center gap-1 text-[15px] font-semibold text-blue! underline-offset-4 hover:underline">
          {s.link.label} <ArrowRight className="size-3.5" aria-hidden="true" />
        </a>
      )}
    </section>
  );
}

function Gate({ g, onUnlock }: { g: GuideContent; onUnlock: (firstName: string) => void }) {
  const [looking, setLooking] = useState<Looking | null>(null);
  useEffect(() => {
    track('lm_gate_view', { magnet_id: MAGNET_ID, tier: TIER });
  }, []);

  return (
    <div className="grid gap-6">
      <div className={card}>
        <div className={`${eyebrow} mb-5`}>{g.gate.preview}</div>
        <div className="grid gap-8">
          {g.sections.slice(0, FREE_SECTIONS).map((_, i) => (
            <Chapter key={i} g={g} i={i} />
          ))}
        </div>
        <ol start={FREE_SECTIONS + 1} className="m-0 mt-8 grid list-none gap-2 p-0">
          {g.sections.slice(FREE_SECTIONS).map((s, i) => (
            <li key={s.id} className="flex items-center gap-3 rounded-[12px] px-4 py-3 ring-1 ring-line">
              <Lock className="size-4 shrink-0 text-slate" aria-hidden="true" />
              <span className="text-[15px] font-semibold text-slate">
                {FREE_SECTIONS + i + 1}. {s.title}
              </span>
              <span className="sr-only">({g.gate.locked})</span>
            </li>
          ))}
        </ol>
      </div>
      <div className={card}>
        <div className="mb-1 flex items-center gap-2 text-blue">
          <Lock className="size-4" aria-hidden="true" />
          <h3 className="m-0! font-heading text-[20px]! font-semibold text-ink">{g.gate.heading}</h3>
        </div>
        <p className="mb-5 text-[15px] leading-relaxed text-slate">{g.gate.body}</p>
        <LeadCaptureForm
          lang={g.lang}
          result={{
            magnetId: MAGNET_ID,
            tier: TIER,
            score: null,
            priority: lookingPriority(looking),
            flags: [`lang-${g.lang}`, ...(looking ? [`looking-${looking}`] : [])],
            outputs: { language: g.lang, lookingAtBusiness: looking ? GUIDES.en.gate.looking[looking] : 'Not answered' }
          }}
          submitLabel={g.gate.submit}
          phoneHint={g.gate.phoneHint}
          before={
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-2 font-sans text-[14px] font-semibold text-ink">
                {g.gate.lookingLegend} <span className="font-normal text-slate">{UI[g.lang].optional}</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(g.gate.looking) as Looking[]).map((k) => (
                  <label key={k} className="flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-[14.5px] text-ink ring-1 ring-line has-checked:bg-blue/5 has-checked:ring-2 has-checked:ring-blue">
                    <input type="radio" name="lm-looking" className="size-4 accent-blue" checked={looking === k} onChange={() => setLooking(k)} />
                    {g.gate.looking[k]}
                  </label>
                ))}
              </div>
            </fieldset>
          }
          onSuccess={(lead) => onUnlock(lead.firstName)}
        />
      </div>
      <Disclaimer text={g.disclaimer} />
    </div>
  );
}

function Unlocked({ g, firstName, focus }: { g: GuideContent; firstName: string; focus: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<'idle' | 'working' | 'error'>('idle');
  const t = UI[g.lang];
  /* Just unlocked: the form that had focus is gone, so move it here. */
  useEffect(() => {
    if (focus) ref.current?.focus();
  }, [focus]);

  async function onDownload() {
    setPdf('working');
    try {
      await downloadPdf(guideReport(g.lang), firstName, g.lang);
      track('lm_pdf_download', { magnet_id: MAGNET_ID, tier: TIER });
      setPdf('idle');
    } catch (e) {
      console.error('[lead-magnets] pdf', e);
      setPdf('error');
    }
  }

  return (
    <div ref={ref} tabIndex={-1} className="grid scroll-mt-28 gap-6 outline-none">
      <div className={card}>
        <div className={`${eyebrow} mb-5`}>{g.unlocked.eyebrow}</div>
        <div className="grid gap-10">
          {g.sections.map((_, i) => (
            <Chapter key={i} g={g} i={i} />
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" className={primaryBtn} onClick={onDownload} disabled={pdf === 'working'}>
            <Download className="size-4" aria-hidden="true" />
            {pdf === 'working' ? t.pdfPreparing : g.unlocked.pdfButton}
          </button>
          {pdf === 'error' && <p role="alert" className="m-0 text-[14px] text-destructive">{t.pdfError}</p>}
        </div>
      </div>
      <ThankYouPanel
        lang={g.lang}
        magnetId={MAGNET_ID}
        tier={TIER}
        bookLabel={g.unlocked.bookLabel}
        note={g.unlocked.note}
        secondary={g.unlocked.secondary}
      />
      <Disclaimer text={g.disclaimer} />
    </div>
  );
}

export default function GreenCardGuidePage({ lang }: { lang: Lang }) {
  const g = GUIDES[lang];
  /* null until mounted: the saved state only exists in the browser. */
  const [saved, setSaved] = useState<Saved | null>(null);
  const [justUnlocked, setJustUnlocked] = useState(false);
  useEffect(() => setSaved(readSaved(lang)), [lang]);

  return (
    <MagnetLanding
      lang={lang}
      magnetId={MAGNET_ID}
      eyebrow={g.landing.eyebrow}
      headline={g.landing.headline}
      subhead={g.landing.subhead}
      bullets={g.landing.bullets}
      startLabel={g.landing.start}
      // shortcut: borrowed photo; swap for a guide mockup (~2600x2000) when one exists.
      heroImage="/img/hero/advisor-client-review.webp"
      heroImageAlt={g.landing.heroAlt}
      toolHeading={g.landing.toolHeading}
      toolIntro={g.landing.toolIntro}
      toolNote={g.landing.toolNote}
    >
      {() =>
        saved === null ? null : saved.unlocked ? (
          <Unlocked g={g} firstName={saved.firstName} focus={justUnlocked} />
        ) : (
          <Gate
            g={g}
            onUnlock={(firstName) => {
              const s = { unlocked: true, firstName };
              try {
                localStorage.setItem(storageKey(lang), JSON.stringify(s));
              } catch {
                /* private mode: the guide still opens for this visit */
              }
              setJustUnlocked(true);
              setSaved(s);
            }}
          />
        )
      }
    </MagnetLanding>
  );
}
