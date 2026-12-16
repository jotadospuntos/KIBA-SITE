'use client';

/*
 * The Bank-Ready Score (lead magnet 01). Questions, weights, caps and fix copy
 * all live in lib/lead-magnets/bank-ready-score.ts; this file only renders.
 * The on-page report and the PDF are built from the same `r` and `report`.
 */

import { useState } from 'react';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import MagnetLanding from '@/components/lead-magnets/MagnetLanding';
import ResultsGate from '@/components/lead-magnets/ResultsGate';
import ToolShell from '@/components/lead-magnets/ToolShell';
import type { Answers, Question } from '@/components/lead-magnets/ToolShell';
import { card, eyebrow } from '@/components/lead-magnets/ui';
import type { Report } from '@/lib/lead-magnets/lead';
import { getProgram } from '@/app/capital-solutions/solutions-data';
import {
  BANDS,
  MAGNET_ID,
  PAYMENT_RELIEF_HREF,
  PILLARS,
  PILLAR_MAX,
  QUESTION_ORDER,
  SCORED,
  TIERS,
  scoreBankReady,
  type BankReadyAnswers,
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

const label = (id: string, value: string | string[]) => {
  const q = SCORED.find((s) => s.id === id) ?? BANDS.find((b) => b.id === id)!;
  const vals = Array.isArray(value) ? value : [value];
  return q.options.filter((o) => vals.includes(o.value)).map((o) => o.label).join(', ');
};

const NEXT_STEP: Record<Tier, { heading: string; body: string; note: string }> = {
  'bank-ready': {
    heading: 'Let’s find the right lender.',
    body: 'Your answers line up with what bank and SBA lenders usually look for. A short call lets us match your request to the lenders most likely to fit it.',
    note: 'You’re in a good spot. The next step is matching your request to the right lender, and that’s what a first call is for.'
  },
  'almost-there': {
    heading: 'Talk through your fixes with Michael.',
    body: 'A short call can tell you which fix to start with and what it may change.',
    note: 'You’re close. A couple of the fixes above could change the terms you’re offered. Let’s talk through which one matters most for you.'
  },
  'build-first': {
    heading: 'Your next steps are on their way by email.',
    body: 'Over the next few weeks we’ll send short, practical notes on getting bank-ready. When you want a second pair of eyes, book a call.',
    note: 'Borrowing before the groundwork is done usually costs more. The fixes above are where I’d start, and I’m glad to help you put them in order.'
  }
};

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
        'Get the 3 fixes that would most improve your terms',
        'Know which financing paths fit your business today'
      ]}
      startLabel="Get My Bank-Ready Score"
      // shortcut: borrowed photo; swap for a report mockup (~2600x2000) when one exists.
      heroImage="/img/hero/owner-reviewing.webp"
      heroImageAlt="A business owner reviewing paperwork"
      toolHeading="How ready is your business for a bank loan?"
      toolIntro="Answer what you know. A best guess is fine, and nothing here checks your credit."
    >
      {(forceMotion) => {
        if (!answers)
          return <ToolShell magnetId={MAGNET_ID} label="Bank-Ready Score" tierOf={(a) => scoreBankReady(a as BankReadyAnswers).tier} questions={QUESTIONS} onComplete={setAnswers} finishLabel="See my score" forceMotion={forceMotion} />;

        const a = answers as BankReadyAnswers;
        const r = scoreBankReady(a);
        const tier = TIERS[r.tier];
        const step = NEXT_STEP[r.tier];
        const paths = r.paths.map((s) => getProgram(s)!).filter(Boolean);
        const pathsIntro =
          r.tier === 'build-first'
            ? 'Once the fixes above are in place, these are the paths that usually fit a request like yours.'
            : 'Based on what the money is for, these are the paths that likely fit.';
        const mcaCopy = 'Daily or weekly payments usually mean short-term, high-cost funding. Before adding anything, it’s worth seeing whether longer-term financing could ease the squeeze on cash flow.';

        const report: Report = {
          magnetName: 'The Bank-Ready Score',
          headline: `${tier.name}: ${r.score} / 100`,
          summary: tier.summary,
          sections: [
            { heading: 'Your score by pillar', bars: PILLARS.map((p) => ({ label: p.label, value: r.pillars[p.id], max: PILLAR_MAX })) },
            ...(r.fixes.length ? [{ heading: 'Your top fixes', items: r.fixes }] : []),
            ...(r.flagMca ? [{ heading: 'About your payment schedule', body: mcaCopy }] : []),
            { heading: 'Paths that likely fit', body: pathsIntro, items: paths.map((p) => `${p.name}: kibadvisors.com/capital-solutions/${p.slug}`) },
            { heading: 'Your next step', body: `${step.heading} ${step.body}` }
          ]
        };

        const outputs: Record<string, string | number> = { score: r.score, uncappedTier: r.uncappedTier, amountVsRevenuePenalty: r.ratioPenalty };
        for (const p of PILLARS) outputs[`pillar_${p.id}`] = r.pillars[p.id];
        for (const id of QUESTION_ORDER) outputs[id] = label(id, a[id]);

        const h3 = 'm-0! mb-3! font-heading text-[20px]! font-semibold text-ink';

        return (
          <ResultsGate
            result={{ magnetId: MAGNET_ID, tier: r.tier, score: r.score, priority: r.priority, flags: r.flagMca ? ['mca'] : [], outputs }}
            teaser={
              <div className={card}>
                <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
                  <ScoreDial score={r.score} />
                  <div className="text-center sm:text-left">
                    <div className={eyebrow}>Your Bank-Ready Score</div>
                    <h3 className="m-0! mt-1! font-heading text-[28px]! font-semibold text-navy-deep">{tier.name}</h3>
                    <p className="m-0 mt-1 text-[16px] text-slate">{tier.summary}</p>
                  </div>
                </div>
                <dl className="m-0 mt-7 grid gap-4 sm:grid-cols-2">
                  {PILLARS.map((p) => (
                    <div key={p.id}>
                      <div className="flex justify-between text-[14px]">
                        <dt className="font-semibold text-ink">{p.label}</dt>
                        <dd className="m-0 text-slate tabular-nums">{r.pillars[p.id]} / {PILLAR_MAX}</dd>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper" aria-hidden="true">
                        <div className="h-full rounded-full bg-blue" style={{ width: `${(r.pillars[p.id] / PILLAR_MAX) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            }
            full={
              <div className="grid gap-8">
                {r.fixes.length > 0 && (
                  <div>
                    <h3 className={h3}>Your top {r.fixes.length === 1 ? 'fix' : `${r.fixes.length} fixes`}</h3>
                    <ol className="m-0 grid list-decimal gap-3 pl-5 text-[15px] leading-relaxed text-ink">
                      {r.fixes.map((f) => <li key={f}>{f}</li>)}
                    </ol>
                  </div>
                )}

                {r.flagMca && (
                  <div className="rounded-[14px] bg-blue/5 p-5 ring-1 ring-blue/30">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="size-4 text-blue" aria-hidden="true" />
                      <h3 className="m-0! font-heading text-[17px]! font-semibold text-ink">About your payment schedule</h3>
                    </div>
                    <p className="mt-2 mb-3 text-[15px] leading-relaxed text-ink">{mcaCopy}</p>
                    <a href={PAYMENT_RELIEF_HREF} className="inline-flex items-center gap-1.5 font-semibold text-blue! underline">
                      See how restructuring works <ArrowRight className="size-4" aria-hidden="true" />
                    </a>
                  </div>
                )}

                <div>
                  <h3 className={h3}>Paths that likely fit</h3>
                  <p className="mb-3 text-[15px] text-slate">{pathsIntro}</p>
                  <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
                    {paths.map((p) => (
                      <li key={p.slug}>
                        <a href={`/capital-solutions/${p.slug}`} className="flex items-center justify-between gap-3 rounded-[12px] px-4 py-3 font-semibold text-ink! no-underline ring-1 ring-line hover:ring-blue-soft">
                          {p.name}
                          <ArrowRight className="size-4 shrink-0 text-blue" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className={h3}>{step.heading}</h3>
                  <p className="m-0 text-[15px] leading-relaxed text-slate">{step.body}</p>
                </div>
              </div>
            }
            report={report}
            thankYou={{ note: step.note, secondary: { label: 'See all capital solutions', href: '/capital-solutions' } }}
          />
        );
      }}
    </MagnetLanding>
  );
}
