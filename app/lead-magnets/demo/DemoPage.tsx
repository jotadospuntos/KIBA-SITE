'use client';

import { useState } from 'react';
import MagnetLanding from '@/components/lead-magnets/MagnetLanding';
import ResultsGate from '@/components/lead-magnets/ResultsGate';
import ToolShell from '@/components/lead-magnets/ToolShell';
import type { Answers, Question } from '@/components/lead-magnets/ToolShell';
import { card, inputClass } from '@/components/lead-magnets/ui';
import type { Report } from '@/lib/lead-magnets/lead';

/* Placeholder questions and scoring: they exist to drive the components, not
   to tell anyone anything. */
const MAGNET_ID = 'demo';

const QUESTIONS: Question[] = [
  {
    id: 'years',
    kind: 'single',
    title: 'How long has the business been operating?',
    options: [
      { value: '0', label: 'Less than a year' },
      { value: '5', label: '1–5 years' },
      { value: '10', label: 'More than 5 years' }
    ]
  },
  {
    id: 'payments',
    kind: 'multi',
    title: 'How are your current business debt payments made?',
    options: [
      { value: 'monthly', label: 'Monthly, or no business debt' },
      { value: 'weekly', label: 'Some weekly' },
      { value: 'daily', label: 'Some daily' }
    ]
  },
  {
    id: 'revenue',
    kind: 'custom',
    title: 'Roughly what was revenue over the last 12 months?',
    help: 'A round number is fine.',
    isValid: (v) => typeof v === 'string' && Number(v.replace(/[$,\s]/g, '')) > 0,
    render: (v, set) => (
      <>
        <label htmlFor="demo-revenue" className="sr-only">Revenue over the last 12 months</label>
        <input id="demo-revenue" inputMode="decimal" className={inputClass} value={(v as string) ?? ''} onChange={(e) => set(e.target.value)} placeholder="$500,000" />
      </>
    )
  }
];

function score(a: Answers) {
  const payments = (a.payments as string[]) ?? [];
  const mca = payments.includes('weekly') || payments.includes('daily');
  const total = Number(a.years) + (mca ? 0 : 10);
  const tier = total >= 15 ? 'strong' : total >= 5 ? 'almost-there' : 'build-first';
  return { total, tier, mca, revenue: Number(String(a.revenue).replace(/[$,\s]/g, '')) };
}

export default function DemoPage() {
  const [answers, setAnswers] = useState<Answers | null>(null);

  return (
    <MagnetLanding
      magnetId={MAGNET_ID}
      eyebrow="Lead Magnet Demo"
      headline={<>Every shared piece,<br />end to end.</>}
      subhead="Three questions, a teaser result, a gated report, the PDF and the thank-you panel. A test page, not a real tool."
      bullets={['Answer three placeholder questions', 'See the teaser without an email', 'Unlock the report, download the PDF']}
      startLabel="Start the demo"
      heroImage="/img/hero/receipts-calculator-desk.webp"
      heroImageAlt="Receipts and a calculator on a desk"
      toolHeading="Try the flow"
    >
      {(forceMotion) => {
        if (!answers) return <ToolShell magnetId={MAGNET_ID} label="Demo" questions={QUESTIONS} onComplete={setAnswers} forceMotion={forceMotion} />;
        const r = score(answers);
        const report: Report = {
          magnetName: 'Lead Magnet Demo',
          headline: `Demo tier: ${r.tier} (${r.total} / 20)`,
          summary: 'This report shows the template every lead magnet uses: headline, summary, bars, lists, Michael’s note and the disclaimer.',
          sections: [
            { heading: 'Your scores', bars: [{ label: 'Time in business', value: Number(answers.years), max: 10 }, { label: 'Payment structure', value: r.mca ? 0 : 10, max: 10 }] },
            { heading: 'What we’d look at next', items: ['A placeholder fix that wraps onto a second line to prove the text wrapping works in the PDF template.', 'A second placeholder fix.'] }
          ]
        };
        return (
          <ResultsGate
            result={{ magnetId: MAGNET_ID, tier: r.tier, score: r.total, priority: r.mca ? 'hot' : 'nurture', flags: r.mca ? ['mca'] : [], outputs: { years: String(answers.years), payments: ((answers.payments as string[]) ?? []).join(','), revenue: r.revenue } }}
            teaser={
              <div className={`${card} text-center`}>
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-blue">Your demo tier</div>
                <div className="mt-2 font-heading text-[40px] font-semibold text-navy-deep">{r.total} / 20</div>
                <p className="m-0 text-slate">{r.tier}</p>
              </div>
            }
            full={
              <>
                <h3 className="m-0! mb-3! font-heading text-[20px]! font-semibold text-ink">What we’d look at next</h3>
                <ul className="m-0 grid gap-2 pl-5 text-[15px] text-ink">
                  {report.sections[1].items!.map((i) => <li key={i}>{i}</li>)}
                </ul>
              </>
            }
            report={report}
            thankYou={{ note: 'Thanks for trying the demo. This is where Michael’s short video for each magnet will go.', secondary: { label: 'Start over', href: '/lead-magnets/demo' } }}
          />
        );
      }}
    </MagnetLanding>
  );
}
