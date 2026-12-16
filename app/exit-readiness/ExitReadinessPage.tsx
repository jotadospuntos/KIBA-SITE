'use client';

/*
 * Exit Readiness Scorecard (lead magnet 10). Questions, options, moves and scoring
 * live in lib/lead-magnets/exit-readiness.ts; this file only renders. The on-page
 * report and the PDF are built from the same `r`.
 */

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import MagnetLanding from '@/components/lead-magnets/MagnetLanding';
import ResultsGate from '@/components/lead-magnets/ResultsGate';
import ToolShell from '@/components/lead-magnets/ToolShell';
import type { Answers, Question } from '@/components/lead-magnets/ToolShell';
import { card, eyebrow } from '@/components/lead-magnets/ui';
import { leadMagnetConfig } from '@/lib/lead-magnets/config';
import type { Report } from '@/lib/lead-magnets/lead';
import {
  MAGNET_ID,
  PILLARS,
  PILLAR_MAX,
  QUESTIONS as SCORED,
  SELLER_CHECK_HREF,
  TIERS,
  TIMELINE,
  scoreExitReadiness,
  type ExitAnswers,
  type Timeline
} from '@/lib/lead-magnets/exit-readiness';

const broker = leadMagnetConfig.sellerCTA === 'partner-broker';

const QUESTIONS: Question[] = [
  ...SCORED.map((q): Question => ({
    id: q.id,
    kind: 'single',
    title: q.title,
    help: PILLARS.find((p) => p.id === q.pillar)!.label,
    options: q.options.map((o, i) => ({ value: String(i), label: o.label }))
  })),
  { id: 'timeline', kind: 'single', title: 'When might you want to sell?', optional: true, options: TIMELINE }
];

const toPicks = (a: Answers): ExitAnswers => Object.fromEntries(SCORED.map((q) => [q.id, Number(a[q.id])]));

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

export default function ExitReadinessPage() {
  const [answers, setAnswers] = useState<Answers | null>(null);

  return (
    <MagnetLanding
      magnetId={MAGNET_ID}
      eyebrow="Exit Readiness Scorecard"
      headline={<>Is your business ready to sell — for what it’s worth?</>}
      subhead="15 questions. 4 minutes. See what buyers and lenders will notice, and the three moves that would add the most value. No credit pull."
      bullets={[
        'Your exit readiness score across the five areas buyers weigh',
        'The three moves that would add the most value in the next 12 months',
        'Whether a buyer could finance your business today'
      ]}
      startLabel="Get My Exit Readiness Score"
      // shortcut: borrowed photo; swap for a report mockup (~2600x2000) when one exists.
      heroImage="/img/hero/workshop-owner.webp"
      heroImageAlt="A business owner in their workshop"
      toolHeading="How ready is your business to sell?"
      toolIntro="Answer what’s true today, not what you plan to fix. Nothing here checks your credit."
    >
      {(forceMotion) => {
        if (!answers)
          return <ToolShell magnetId={MAGNET_ID} label="Exit Readiness Scorecard" tierOf={(a) => scoreExitReadiness(toPicks(a)).tier} questions={QUESTIONS} onComplete={setAnswers} finishLabel="See my score" forceMotion={forceMotion} />;

        const picks = toPicks(answers);
        const timeline = answers.timeline as Timeline | undefined;
        const r = scoreExitReadiness(picks, timeline);
        const tier = TIERS[r.tier];
        const nextStep = broker
          ? 'We’ll introduce you to a business broker we trust, who can help you plan the sale around these moves.'
          : 'Talk with Michael about your exit plan. A short call can show which of these moves matters most for your business and your timeline.';
        const movesIntro = r.moves.length ? 'The lowest-scoring areas in your answers, in the order we’d tackle them.' : 'Nothing scored low enough to flag. Keep doing what you’re doing, and keep the records to prove it.';

        const report: Report = {
          magnetName: 'Exit Readiness Scorecard',
          headline: `${tier.name}: ${r.score} / 100`,
          summary: tier.summary,
          sections: [
            { heading: 'Your score by pillar', bars: PILLARS.map((p) => ({ label: p.label, value: r.pillars[p.id], max: PILLAR_MAX })) },
            { heading: 'Your top moves for the next 12 months', body: movesIntro, items: r.moves },
            { heading: 'What buyers and lenders look at', items: PILLARS.map((p) => `${p.label}: ${p.why}`) },
            { heading: 'Could a buyer finance your business?', body: `Check the price range a buyer could actually finance: kibadvisors.com${SELLER_CHECK_HREF}` },
            { heading: 'Your next step', body: nextStep }
          ]
        };

        const outputs: Record<string, string | number> = { score: r.score, timeline: timeline ?? 'Not answered' };
        for (const p of PILLARS) outputs[`pillar_${p.id}`] = `${r.pillars[p.id]} / ${PILLAR_MAX}`;
        r.moves.forEach((m, i) => (outputs[`move_${i + 1}`] = m));
        for (const q of SCORED) outputs[q.id] = q.options[picks[q.id]].label;

        const flags = [...(timeline ? [`timeline-${timeline}`] : []), ...(broker ? ['handoff-broker'] : [])];
        const h3 = 'm-0! mb-3! font-heading text-[20px]! font-semibold text-ink';

        return (
          <ResultsGate
            result={{ magnetId: MAGNET_ID, tier: r.tier, score: r.score, priority: r.priority, flags, outputs }}
            unlockLabel={broker ? 'Get my full report + a broker introduction' : 'Get my top 3 moves'}
            teaser={
              <div className={card}>
                <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
                  <ScoreDial score={r.score} />
                  <div className="text-center sm:text-left">
                    <div className={eyebrow}>Your Exit Readiness Score</div>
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
                <div>
                  <h3 className={h3}>Your top moves for the next 12 months</h3>
                  <p className="mb-3 text-[15px] text-slate">{movesIntro}</p>
                  {r.moves.length > 0 && (
                    <ol className="m-0 grid list-decimal gap-3 pl-5 text-[15px] leading-relaxed text-ink">
                      {r.moves.map((m) => <li key={m}>{m}</li>)}
                    </ol>
                  )}
                </div>

                <div>
                  <h3 className={h3}>What buyers and lenders look at</h3>
                  <dl className="m-0 grid gap-4">
                    {PILLARS.map((p) => (
                      <div key={p.id}>
                        <dt className="font-semibold text-ink">{p.label} <span className="font-normal text-slate tabular-nums">· {r.pillars[p.id]} / {PILLAR_MAX}</span></dt>
                        <dd className="m-0 mt-1 text-[15px] leading-relaxed text-slate">{p.why}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="rounded-[14px] bg-blue/5 p-5 ring-1 ring-blue/30">
                  <h3 className="m-0! font-heading text-[17px]! font-semibold text-ink">Could a buyer finance your business?</h3>
                  <p className="mt-2 mb-3 text-[15px] leading-relaxed text-ink">Most business sales die in underwriting. See the price range a buyer could actually finance, in about 3 minutes.</p>
                  <a href={SELLER_CHECK_HREF} className="inline-flex items-center gap-1.5 font-semibold text-blue! underline">
                    Check if a buyer could finance your business <ArrowRight className="size-4" aria-hidden="true" />
                  </a>
                </div>

                <div>
                  <h3 className={h3}>Your next step</h3>
                  <p className="m-0 text-[15px] leading-relaxed text-slate">{nextStep}</p>
                </div>
              </div>
            }
            report={report}
            thankYou={{
              bookLabel: broker ? 'Or talk with Michael first' : 'Talk with Michael about your exit plan',
              note: broker
                ? 'Thanks for taking the scorecard. We’ll be in touch to introduce you to a business broker we trust.'
                : 'Most of the value in a sale is built in the years before it. On a short call I’ll walk through your score and help you put these moves in order for your timeline.',
              secondary: { label: 'Check if a buyer could finance your business', href: SELLER_CHECK_HREF }
            }}
          />
        );
      }}
    </MagnetLanding>
  );
}
