'use client';

/*
 * The Bank-Ready Score (lead magnet 01). Questions, weights, caps and fix copy
 * all live in lib/lead-magnets/bank-ready-score.ts; this file only renders.
 *
 * Decided (client feedback, 2026-12): the completed summary is NOT shown or
 * downloaded here. Visitors get the score and pillars, then book a discovery
 * call and send documents; the team sends the completed summary afterwards,
 * from the PDF link the server puts in the GHL note (/api/lead-magnets/report).
 * In its place: the steps, the booking CTA and an interactive SAMPLE summary.
 * Not ResultsGate: that one unlocks a full report, which this magnet no longer does.
 */

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarDays } from 'lucide-react';
import MagnetLanding from '@/components/lead-magnets/MagnetLanding';
import Disclaimer from '@/components/lead-magnets/Disclaimer';
import LeadCaptureForm from '@/components/lead-magnets/LeadCaptureForm';
import ThankYouPanel from '@/components/lead-magnets/ThankYouPanel';
import ToolShell from '@/components/lead-magnets/ToolShell';
import type { Answers, Question } from '@/components/lead-magnets/ToolShell';
import { card, eyebrow, primaryBtn } from '@/components/lead-magnets/ui';
import { leadMagnetConfig } from '@/lib/lead-magnets/config';
import { track } from '@/lib/lead-magnets/track';
import { getProgram } from '@/app/capital-solutions/solutions-data';
import {
  BANDS,
  MAGNET_ID,
  PILLARS,
  PILLAR_MAX,
  QUESTION_ORDER,
  SAMPLE_ANSWERS,
  SCORED,
  TIERS,
  bankReadyOutputs,
  scoreBankReady,
  type BankReadyAnswers,
  type Pillar,
  type Tier
} from '@/lib/lead-magnets/bank-ready-score';

const QUESTIONS: Question[] = QUESTION_ORDER.map((id) => {
  const q = SCORED.find((s) => s.id === id) ?? BANDS.find((b) => b.id === id)!;
  return {
    id,
    kind: 'kind' in q ? q.kind : 'single',
    title: q.title,
    help: q.help,
    exclusive: 'exclusive' in q ? q.exclusive : undefined,
    options: q.options.map((o) => ({ value: o.value, label: o.label }))
  };
});

/* Michael's note on the booking card, per tier. No promise of an instant report. */
const NOTE: Record<Tier, string> = {
  'bank-ready':
    'You’re in a good spot. On a short call we’ll go over what you need, then review your documents and send your completed summary, matched to the lenders most likely to fit.',
  'almost-there':
    'You’re close. A couple of fixes could change the terms you’re offered. Book a call and send your documents, and your completed summary will show which fix to start with.',
  'build-first':
    'Borrowing before the groundwork is done usually costs more. Book a call and we’ll put the fixes in order with you. Your completed summary follows once we’ve seen your documents.'
};

const STEPS = [
  { title: 'Book a discovery call', body: 'A short call with Michael to talk through your score and what the money is for.' },
  { title: 'Send your documents', body: 'On the call we’ll tell you exactly what to send and how to send it securely, usually recent tax returns and current financials.' },
  { title: 'Receive your completed summary', body: 'Your Bank-Ready Summary: your top fixes and the financing paths that fit, based on your real numbers.' }
];

const SAMPLE = scoreBankReady(SAMPLE_ANSWERS);

function ScoreDial({ score }: { score: number }) {
  const c = 2 * Math.PI * 52;
  return (
    <svg viewBox="0 0 120 120" className="size-32 shrink-0" role="img" aria-label={`Score ${score} out of 100`}>
      <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" className="stroke-paper" />
      <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-blue" strokeDasharray={`${(score / 100) * c} ${c}`} transform="rotate(-90 60 60)" />
      <text x="60" y="58" textAnchor="middle" className="fill-navy-deep font-heading text-[30px] font-semibold">{score}</text>
      <text x="60" y="78" textAnchor="middle" className="fill-slate text-[12px]">of 100</text>
    </svg>
  );
}

function PillarBars({ pillars }: { pillars: Record<Pillar, number> }) {
  return (
    <dl className="m-0 grid gap-4 sm:grid-cols-2">
      {PILLARS.map((p) => (
        <div key={p.id}>
          <div className="flex justify-between text-[14px]">
            <dt className="font-semibold text-ink">{p.label}</dt>
            <dd className="m-0 text-slate tabular-nums">{pillars[p.id]} / {PILLAR_MAX}</dd>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper" aria-hidden="true">
            <div className="h-full rounded-full bg-blue" style={{ width: `${(pillars[p.id] / PILLAR_MAX) * 100}%` }} />
          </div>
        </div>
      ))}
    </dl>
  );
}

/* The same booking link and event as ThankYouPanel's button. */
function BookCallButton({ tier }: { tier: string }) {
  return (
    <a href={leadMagnetConfig.bookingUrl} target="_blank" rel="noopener" className={primaryBtn} onClick={() => track('lm_booking_click', { magnet_id: MAGNET_ID, tier })}>
      <CalendarDays className="size-4" aria-hidden="true" />
      Book a discovery call
    </a>
  );
}

const TABS = ['Score', 'Pillars', 'Top fixes', 'Financing paths'] as const;

/* WAI-ARIA tabs: arrow keys / Home / End move between them. 2x2 on phones so
   no tab is hidden off-screen. */
function SampleSummary({ tier }: { tier: string }) {
  const [tab, setTab] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const t = TIERS[SAMPLE.tier];

  const onKey = (e: KeyboardEvent) => {
    const to = { ArrowRight: tab + 1, ArrowLeft: tab - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = (to + TABS.length) % TABS.length;
    setTab(i);
    tabs.current[i]?.focus();
  };

  return (
    <motion.div
      className={card}
      role="region"
      aria-labelledby="brs-sample-title"
      viewport={{ once: true, amount: 0.4 }}
      onViewportEnter={() => track('lm_sample_view', { magnet_id: MAGNET_ID, tier })}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-navy-deep px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white">Sample</span>
        <span className={eyebrow}>Bank-Ready Summary</span>
      </div>
      <h3 id="brs-sample-title" className="m-0! mt-3! font-heading text-[22px]! font-semibold text-ink">What a completed summary looks like</h3>
      <p className="mt-2 mb-0 text-[15px] leading-relaxed text-slate">
        An example business: 5+ years operating, about $1.2M in annual revenue, looking for equipment and working capital.{' '}
        <strong className="text-ink">Illustrative figures only. This is not a real client, and these are not your results.</strong>
      </p>

      <div role="tablist" aria-label="Sample summary sections" className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {TABS.map((label, i) => (
          <button
            key={label}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`brs-tab-${i}`}
            aria-selected={tab === i}
            aria-controls="brs-tabpanel"
            tabIndex={tab === i ? 0 : -1}
            onClick={() => setTab(i)}
            onKeyDown={onKey}
            className={`min-h-11 rounded-full! px-4! py-2! font-sans text-[14px]! font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-soft ${
              tab === i ? 'bg-blue text-white' : 'bg-paper text-ink hover:bg-blue/10'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div id="brs-tabpanel" role="tabpanel" aria-labelledby={`brs-tab-${tab}`} tabIndex={0} className="mt-5 min-h-[200px] rounded-[14px] p-1 outline-none focus-visible:ring-2 focus-visible:ring-blue-soft">
        {tab === 0 && (
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <ScoreDial score={SAMPLE.score} />
            <div className="text-center sm:text-left">
              <div className="font-heading text-[24px] font-semibold text-navy-deep">{t.name}</div>
              <p className="m-0 mt-1 text-[15px] text-slate">{t.summary}</p>
            </div>
          </div>
        )}
        {tab === 1 && <PillarBars pillars={SAMPLE.pillars} />}
        {tab === 2 && (
          <ol className="m-0 grid list-decimal gap-3 pl-5 text-[15px] leading-relaxed text-ink">
            {SAMPLE.fixes.map((f) => <li key={f}>{f}</li>)}
          </ol>
        )}
        {tab === 3 && (
          <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
            {SAMPLE.paths.map((s) => getProgram(s)).filter((p) => p !== undefined).map((p) => (
              <li key={p.slug}>
                <a href={`/capital-solutions/${p.slug}`} className="flex items-center justify-between gap-3 rounded-[12px] px-4 py-3 font-semibold text-ink! no-underline ring-1 ring-line hover:ring-blue-soft">
                  {p.name}
                  <ArrowRight className="size-4 shrink-0 text-blue" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <BookCallButton tier={tier} />
        <span className="text-[14px] text-slate">Yours is prepared from your own numbers after the call.</span>
      </div>
    </motion.div>
  );
}

function Gate({ a }: { a: BankReadyAnswers }) {
  const [submitted, setSubmitted] = useState(false);
  const nextRef = useRef<HTMLHeadingElement>(null);
  const r = scoreBankReady(a);
  const tier = TIERS[r.tier];

  useEffect(() => {
    track('lm_gate_view', { magnet_id: MAGNET_ID, tier: r.tier });
  }, [r.tier]);
  /* The form that had focus is gone: move it to what replaced it. */
  useEffect(() => {
    if (submitted) nextRef.current?.focus();
  }, [submitted]);

  const h3 = 'm-0! font-heading text-[20px]! font-semibold text-ink';

  return (
    <div className="grid gap-6">
      <div className={card}>
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <ScoreDial score={r.score} />
          <div className="text-center sm:text-left">
            <div className={eyebrow}>Your Bank-Ready Score</div>
            <h3 className="m-0! mt-1! font-heading text-[28px]! font-semibold text-navy-deep">{tier.name}</h3>
            <p className="m-0 mt-1 text-[16px] text-slate">{tier.summary}</p>
          </div>
        </div>
        <div className="mt-7">
          <PillarBars pillars={r.pillars} />
        </div>
      </div>

      {submitted ? (
        <>
          <div className={card}>
            <h3 ref={nextRef} tabIndex={-1} className={`${h3} scroll-mt-28 outline-none`}>Your next steps</h3>
            <ol className="m-0 mt-5 grid list-none gap-5 p-0">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-blue font-heading text-[16px] font-semibold text-white">{i + 1}</span>
                  <div>
                    <div className="font-sans text-[16px] font-semibold text-ink">{s.title}</div>
                    <p className="m-0 mt-1 text-[15px] leading-relaxed text-slate">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <ThankYouPanel magnetId={MAGNET_ID} tier={r.tier} note={NOTE[r.tier]} bookLabel="Book a discovery call" />
          <SampleSummary tier={r.tier} />
        </>
      ) : (
        <div className={card}>
          <h3 className={`${h3} mb-1!`}>Save your score and get your completed summary</h3>
          <p className="mb-5 text-[15px] leading-relaxed text-slate">
            Tell us where to reach you. Your completed Bank-Ready Summary, with your top fixes and the financing paths that fit, is prepared after a short discovery call and a look at your documents.
          </p>
          <LeadCaptureForm
            result={{ magnetId: MAGNET_ID, tier: r.tier, score: r.score, priority: r.priority, flags: r.flagMca ? ['mca'] : [], outputs: bankReadyOutputs(a, r) }}
            answers={a}
            submitLabel="Save my score"
            phoneHint="Add your number and we can confirm your call by phone."
            onSuccess={() => setSubmitted(true)}
          />
        </div>
      )}

      <Disclaimer />
    </div>
  );
}

export default function BankReadyScorePage() {
  const [answers, setAnswers] = useState<Answers | null>(null);

  return (
    <MagnetLanding
      magnetId={MAGNET_ID}
      eyebrow="The Bank-Ready Score"
      headline={<>Will a bank say yes?<br />Find out before you apply.</>}
      subhead="12 quick questions. 3 minutes. No credit pull. An honest answer from lenders with 25+ years at the table."
      bullets={[
        'See your score across the four things lenders weigh most',
        'Talk it through on a short discovery call',
        'Get a completed summary with your top fixes and the financing paths that fit'
      ]}
      startLabel="Get My Bank-Ready Score"
      // shortcut: borrowed photo; swap for a report mockup (~2600x2000) when one exists.
      heroImage="/img/hero/owner-reviewing.webp"
      heroImageAlt="A business owner reviewing paperwork"
      toolHeading="How ready is your business for a bank loan?"
      toolIntro="Answer what you know. A best guess is fine, and nothing here checks your credit."
      toolNote="No credit pull. Your answers stay in your browser until you save your score."
    >
      {(forceMotion) =>
        answers ? (
          <Gate a={answers as BankReadyAnswers} />
        ) : (
          <ToolShell magnetId={MAGNET_ID} label="Bank-Ready Score" tierOf={(a) => scoreBankReady(a as BankReadyAnswers).tier} questions={QUESTIONS} onComplete={setAnswers} finishLabel="See my score" forceMotion={forceMotion} />
        )
      }
    </MagnetLanding>
  );
}
