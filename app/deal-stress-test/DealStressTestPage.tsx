'use client';

/*
 * The Deal Stress Test (lead magnet 06). Math and constants live in
 * lib/lead-magnets/deal-stress-test.ts + config; this file renders. The teaser,
 * the full view and the PDF are built from the same `r`. The "levers" are a
 * live what-if on top: they don't change what was submitted or the PDF.
 */

import { useMemo, useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import MagnetLanding from '@/components/lead-magnets/MagnetLanding';
import ResultsGate from '@/components/lead-magnets/ResultsGate';
import ToolShell from '@/components/lead-magnets/ToolShell';
import type { Answers, Question } from '@/components/lead-magnets/ToolShell';
import { card, eyebrow, inputClass } from '@/components/lead-magnets/ui';
import { Adorned } from '@/components/debt-schedule/fields';
import { formatDollarInput, parseNumber } from '@/lib/debt-schedule/format';
import { floorDscr, formatDscr } from '@/lib/dscr/calc';
import { leadMagnetConfig } from '@/lib/lead-magnets/config';
import type { Report } from '@/lib/lead-magnets/lead';
import { unlockChecklist } from '@/lib/lead-magnets/buyers-checklist';
import {
  ASSUMPTIONS,
  MAGNET_ID,
  VERDICT,
  stressTest,
  supportedPrices,
  verdictLine,
  type Deal,
  type Verdict
} from '@/lib/lead-magnets/deal-stress-test';

const { acquisition: A, dscr: D } = leadMagnetConfig;

type Form = Record<string, string | boolean>;
const num = (s: unknown) => (typeof s === 'string' ? parseNumber(s) : NaN);
const opt = (s: unknown) => (typeof s !== 'string' || s.trim() === '' ? 0 : num(s)); // blank optional = 0
const usd = (n: number) => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const x = (d: number | null) => (d === null ? 'n/a' : `${formatDscr(d)}x`);
const label = 'mb-1.5 block font-sans text-[13.5px] font-semibold text-ink';
const hint = 'mb-1.5 text-[13px] leading-snug text-slate';

function MoneyInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <Adorned symbol="$" side="left">
      <input id={id} inputMode="decimal" autoComplete="off" className={`${inputClass} pl-8`} value={value}
        onChange={(e) => onChange(e.target.value)} onBlur={(e) => onChange(formatDollarInput(e.target.value))} />
    </Adorned>
  );
}

/* A group of labelled inputs stored as one answer object. */
function Fields({ value, setValue, children }: { value: unknown; setValue: (v: unknown) => void; children: (f: Form, set: (k: string, v: string | boolean) => void) => ReactNode }) {
  const f = (value ?? {}) as Form;
  return <div className="grid gap-5">{children(f, (k, v) => setValue({ ...f, [k]: v }))}</div>;
}

function Money({ f, set, k, title, help, optional }: { f: Form; set: (k: string, v: string) => void; k: string; title: string; help?: string; optional?: boolean }) {
  return (
    <div>
      <label htmlFor={`ds-${k}`} className={label}>{title} {optional && <span className="font-normal text-slate">(optional)</span>}</label>
      {help && <p className={hint}>{help}</p>}
      <MoneyInput id={`ds-${k}`} value={(f[k] as string) ?? ''} onChange={(v) => set(k, v)} />
    </div>
  );
}

const pctOk = (s: unknown) => num(s) >= 0 && num(s) <= 100;
const optOk = (s: unknown) => opt(s) >= 0;

const QUESTIONS: Question[] = [
  {
    id: 'stage',
    kind: 'single',
    title: 'Do you have a specific deal in front of you?',
    options: [
      { value: 'under-loi', label: 'Yes, I’m under LOI' },
      { value: 'evaluating', label: 'Yes, I’m evaluating one' },
      { value: 'exploring', label: 'Just exploring' }
    ]
  },
  {
    id: 'deal',
    kind: 'custom',
    title: 'Tell us about the business.',
    help: 'Use the numbers from the listing if you have them. A best guess is fine.',
    render: (v, setV) => (
      <Fields value={v} setValue={setV}>
        {(f, set) => (
          <>
            <Money f={f} set={set} k="price" title="Asking price" />
            <Money f={f} set={set} k="sde" title="Seller’s discretionary earnings (SDE), last 12 months"
              help="Profit + owner’s salary + owner perks + one-time expenses. Use the number from the listing if you have it." />
          </>
        )}
      </Fields>
    ),
    isValid: (v) => num((v as Form)?.price) > 0 && num((v as Form)?.sde) > 0
  },
  {
    id: 'you',
    kind: 'custom',
    title: 'Your salary and your down payment.',
    help: 'Your salary comes out before the loan does, so the deal has to pay you too.',
    render: (v, setV) => (
      <Fields value={v} setValue={setV}>
        {(f, set) => (
          <>
            <Money f={f} set={set} k="salary" title="Salary you need to take each year" />
            <fieldset className="m-0 border-0 p-0">
              <legend className={label}>Down payment</legend>
              <p className={hint}>{Math.round(A.defaultDownPaymentPct * 100)}% is a common starting point for SBA acquisitions; your lender will confirm what applies to your deal.</p>
              <div className="mb-2 flex gap-4 text-[14.5px] text-ink">
                {(['pct', 'usd'] as const).map((m) => (
                  <label key={m} className="flex cursor-pointer items-center gap-2">
                    <input type="radio" name="ds-down-mode" className="size-4 accent-blue" checked={f.downMode === m} onChange={() => set('downMode', m)} />
                    {m === 'pct' ? 'Percent of price' : 'Dollar amount'}
                  </label>
                ))}
              </div>
              {f.downMode === 'usd' ? (
                <MoneyInput id="ds-down" value={(f.downUsd as string) ?? ''} onChange={(s) => set('downUsd', s)} />
              ) : (
                <Adorned symbol="%" side="right">
                  <input id="ds-down" aria-label="Down payment, percent of price" inputMode="decimal" className={`${inputClass} pr-9`} value={(f.downPct as string) ?? ''} onChange={(e) => set('downPct', e.target.value)} />
                </Adorned>
              )}
            </fieldset>
          </>
        )}
      </Fields>
    ),
    isValid: (v) => {
      const f = (v ?? {}) as Form;
      return num(f.salary) >= 0 && (f.downMode === 'usd' ? num(f.downUsd) >= 0 : pctOk(f.downPct));
    }
  },
  {
    id: 'extras',
    kind: 'custom',
    title: 'Anything else in the structure?',
    help: 'All optional. Leave a box blank if it doesn’t apply.',
    render: (v, setV) => (
      <Fields value={v} setValue={setV}>
        {(f, set) => (
          <>
            <Money f={f} set={set} k="wc" optional title="Working capital to include in the loan" />
            <div>
              <Money f={f} set={set} k="note" optional title="Seller note" help="The part of the price the seller agrees to be paid over time." />
              {opt(f.note) > 0 && (
                <div className="mt-3 grid gap-3 rounded-[14px] bg-paper/60 p-4 ring-1 ring-line">
                  <label className="flex cursor-pointer items-center gap-2 text-[14.5px] text-ink">
                    <input type="checkbox" className="size-4 accent-blue" checked={f.standby === true} onChange={(e) => set('standby', e.target.checked)} />
                    On full standby (no payments for now)
                  </label>
                  {f.standby !== true && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="ds-noteRate" className={label}>Note rate</label>
                        <Adorned symbol="%" side="right">
                          <input id="ds-noteRate" inputMode="decimal" className={`${inputClass} pr-9`} value={(f.noteRate as string) ?? ''} onChange={(e) => set('noteRate', e.target.value)} />
                        </Adorned>
                      </div>
                      <div>
                        <label htmlFor="ds-noteYears" className={label}>Term (years)</label>
                        <input id="ds-noteYears" inputMode="numeric" className={inputClass} value={(f.noteYears as string) ?? ''} onChange={(e) => set('noteYears', e.target.value)} />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <Money f={f} set={set} k="re" optional title="Real estate included in the price" help="Its value, if the building or land comes with the business." />
            <Money f={f} set={set} k="capex" optional title="Yearly equipment and maintenance reserve" />
          </>
        )}
      </Fields>
    ),
    isValid: (v) => {
      const f = (v ?? {}) as Form;
      const noteTerms = opt(f.note) <= 0 || f.standby === true || (pctOk(f.noteRate) && num(f.noteYears) > 0 && num(f.noteYears) <= 40);
      return optOk(f.wc) && optOk(f.note) && optOk(f.re) && optOk(f.capex) && noteTerms;
    }
  }
];

const INITIAL: Answers = {
  you: { salary: formatDollarInput(String(A.defaultBuyerSalary)), downMode: 'pct', downPct: String(A.defaultDownPaymentPct * 100) },
  extras: { noteRate: String(A.sellerNoteRate * 100), noteYears: String(A.sellerNoteYears) }
};

function toDeal(a: Answers): Deal {
  const d = a.deal as Form, y = a.you as Form, e = a.extras as Form;
  const price = num(d.price);
  return {
    price,
    sde: num(d.sde),
    salary: num(y.salary),
    downPct: Math.min(1, y.downMode === 'usd' ? num(y.downUsd) / price : num(y.downPct) / 100),
    workingCapital: opt(e.wc),
    sellerNote: opt(e.note),
    standby: e.standby === true,
    noteRate: num(e.noteRate) / 100,
    noteYears: num(e.noteYears),
    realEstate: opt(e.re),
    capex: opt(e.capex)
  };
}

const TONE: Record<Verdict, { dot: string; text: string }> = {
  pencils: { dot: 'bg-emerald-600', text: 'text-emerald-700' },
  tight: { dot: 'bg-amber-500', text: 'text-amber-700' },
  'no-cashflow': { dot: 'bg-red-600', text: 'text-red-700' }
};

function VerdictBadge({ v }: { v: Verdict }) {
  return (
    <span className={`inline-flex items-center gap-2 font-heading text-[22px] font-semibold ${TONE[v].text}`}>
      <span className={`size-3.5 rounded-full ${TONE[v].dot}`} aria-hidden="true" />
      {VERDICT[v]}
    </span>
  );
}

const Stat = ({ k, v }: { k: string; v: string }) => (
  <div className="rounded-[14px] bg-paper/60 p-4 ring-1 ring-line">
    <dt className="text-[13px] text-slate">{k}</dt>
    <dd className="m-0 font-heading text-[20px] font-semibold text-navy-deep tabular-nums">{v}</dd>
  </div>
);

/* Live what-if sliders. Recomputes stressTest only (cheap), not the price search. */
function Levers({ deal }: { deal: Deal }) {
  const [d, setD] = useState(deal);
  const r = useMemo(() => stressTest(d), [d]);
  const sliders: { k: 'price' | 'downPct' | 'sellerNote' | 'salary'; title: string; min: number; max: number; step: number; show: (n: number) => string }[] = [
    { k: 'price', title: 'Price', min: Math.round(deal.price * 0.5), max: Math.round(deal.price * 1.5), step: 5000, show: usd },
    { k: 'downPct', title: 'Down payment', min: 0, max: 0.5, step: 0.01, show: (n) => `${Math.round(n * 100)}% (${usd(n * d.price)})` },
    { k: 'sellerNote', title: 'Seller note', min: 0, max: Math.round(deal.price * 0.5), step: 5000, show: usd },
    { k: 'salary', title: 'Your salary', min: 0, max: Math.max(deal.salary * 2, 50_000), step: 1000, show: usd }
  ];
  return (
    <div className="rounded-[16px] p-5 ring-1 ring-line">
      <h3 className="m-0! mb-1! font-heading text-[20px]! font-semibold text-ink">Pull the levers</h3>
      <p className="mt-0 mb-5 text-[14.5px] text-slate">Move a slider and the verdict updates. Useful before you counter-offer.</p>
      <div className="grid gap-5">
        {sliders.map((s) => (
          <div key={s.k}>
            <div className="mb-1 flex justify-between gap-4 text-[14.5px]">
              <label htmlFor={`lv-${s.k}`} className="font-semibold text-ink">{s.title}</label>
              <span className="font-semibold text-ink tabular-nums">{s.show(d[s.k] as number)}</span>
            </div>
            <input id={`lv-${s.k}`} type="range" className="h-8 w-full cursor-pointer accent-blue" min={s.min} max={s.max} step={s.step}
              value={d[s.k] as number} onChange={(e) => setD({ ...d, [s.k]: Number(e.target.value) })} />
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4" aria-live="polite">
        <VerdictBadge v={r.verdict} />
        <span className="text-[15px] text-ink tabular-nums">DSCR <strong>{x(r.dscr)}</strong> · {usd(r.cashLeftAfterDebt)}/yr left after debt</span>
      </div>
    </div>
  );
}

export default function DealStressTestPage() {
  const [answers, setAnswers] = useState<Answers | null>(null);

  return (
    <MagnetLanding
      magnetId={MAGNET_ID}
      eyebrow="The Deal Stress Test"
      headline={<>Before you sign the LOI, stress-test the deal.</>}
      subhead="Enter the asking price and the business’s cash flow. See whether it pencils after your loan and your salary — and the price the numbers actually support. No credit pull."
      bullets={[
        'A clear verdict: pencils, tight, or doesn’t cash-flow',
        'Your estimated loan, payment, and coverage ratio',
        'The maximum price this business’s cash flow supports'
      ]}
      startLabel="Stress-Test My Deal"
      // shortcut: borrowed photo; swap for a report mockup (~2600x2000) when one exists.
      heroImage="/img/hero/deal-handshake.webp"
      heroImageAlt="Two people shaking hands over a business deal"
      toolHeading="Does this deal cash-flow?"
      toolIntro="Four quick steps. Nothing here checks your credit."
    >
      {(forceMotion) => {
        if (!answers)
          return <ToolShell magnetId={MAGNET_ID} label="Deal Stress Test" tierOf={(a) => stressTest(toDeal(a)).verdict} questions={QUESTIONS} initialAnswers={INITIAL} onComplete={setAnswers} finishLabel="Stress-test it" forceMotion={forceMotion} />;

        const deal = toDeal(answers);
        const r = stressTest(deal);
        const { healthy, comfortable } = supportedPrices(deal);
        const line = verdictLine(r);
        const gap = healthy !== null ? deal.price - healthy : null;
        const priceLine =
          healthy === null
            ? 'With this cash flow and structure, there’s no price at which the payments reach a healthy coverage ratio.'
            : `At a healthy coverage ratio, this business supports a price of about ${usd(healthy)}. You’re being asked ${usd(deal.price)}.`;
        const gapLine = gap === null ? '' : gap > 0 ? `That’s ${usd(gap)} above what the cash flow supports.` : `The asking price is ${usd(-gap)} under that.`;

        const numbers: [string, string][] = [
          ['Estimated loan', usd(r.seniorLoan)],
          ['Monthly payments', usd(r.monthlySenior + r.monthlyNote)],
          ['Annual debt service', usd(r.annualDebtService)],
          ['DSCR', x(r.dscr)],
          ['Cash left after debt', `${usd(r.cashLeftAfterDebt)}/yr`],
          ['Down payment', usd(r.downPayment)]
        ];

        const report: Report = {
          magnetName: 'The Deal Stress Test',
          headline: `${VERDICT[r.verdict]}: DSCR ${x(r.dscr)}`,
          summary: `${line} ${priceLine} ${gapLine}`.trim(),
          sections: [
            {
              heading: 'What the cash flow supports',
              items: [
                `Asking price: ${usd(deal.price)}`,
                `Healthy price (${x(D.targetLenderDSCR)} coverage): ${healthy === null ? 'none' : usd(healthy)}`,
                `Comfortable price (${x(D.strongDSCR)} coverage): ${comfortable === null ? 'none' : usd(comfortable)}`
              ]
            },
            { heading: 'Your loan and payments', items: numbers.map(([k, v]) => `${k}: ${v}`) },
            {
              heading: 'What you entered',
              items: [
                `SDE: ${usd(deal.sde)}`,
                `Your salary: ${usd(deal.salary)}`,
                `Down payment: ${Math.round(deal.downPct * 100)}%`,
                `Working capital: ${usd(deal.workingCapital)}`,
                `Seller note: ${usd(deal.sellerNote)}${deal.sellerNote > 0 ? (deal.standby ? ' (on standby)' : ` at ${(deal.noteRate * 100).toFixed(1)}% over ${deal.noteYears} years`) : ''}`,
                `Real estate: ${usd(deal.realEstate)}`,
                `Yearly reserve: ${usd(deal.capex)}`
              ]
            },
            { heading: 'Assumptions', body: ASSUMPTIONS },
            { heading: 'Your next step', body: 'Talk through this deal with Michael before you sign. A short call can show which levers (price, seller note, down payment) make the most difference.' }
          ]
        };

        const outputs: Record<string, string | number | boolean> = {
          dealStage: answers.stage as string,
          verdict: VERDICT[r.verdict],
          askingPrice: Math.round(deal.price),
          sde: Math.round(deal.sde),
          buyerSalary: Math.round(deal.salary),
          downPaymentPct: Math.round(deal.downPct * 1000) / 10,
          workingCapital: Math.round(deal.workingCapital),
          sellerNote: Math.round(deal.sellerNote),
          sellerNoteStandby: deal.standby,
          realEstate: Math.round(deal.realEstate),
          capexReserve: Math.round(deal.capex),
          seniorLoan: Math.round(r.seniorLoan),
          annualDebtService: Math.round(r.annualDebtService),
          dscr: r.dscr === null ? 'n/a' : floorDscr(r.dscr),
          cashLeftAfterDebt: Math.round(r.cashLeftAfterDebt),
          healthyPrice: healthy ?? 'none',
          comfortablePrice: comfortable ?? 'none',
          assumptions: ASSUMPTIONS
        };
        if (deal.sellerNote > 0 && !deal.standby) Object.assign(outputs, { sellerNoteRate: deal.noteRate * 100, sellerNoteYears: deal.noteYears });

        return (
          <ResultsGate
            result={{ magnetId: MAGNET_ID, tier: r.verdict, score: r.dscr === null ? null : floorDscr(r.dscr), priority: 'hot', flags: [], outputs }}
            unlockLabel="Unlock my full breakdown + the Buyer’s Kit"
            /* The Buyer's Kit: this unlock also opens /buyers-checklist in this browser
               (the lm:buyers-kit tag is added server-side, in leadTags). */
            onUnlock={(l) => unlockChecklist(l.firstName)}
            teaser={
              <div className={card}>
                <div className={eyebrow}>Your verdict</div>
                <div className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-1">
                  <VerdictBadge v={r.verdict} />
                  {r.dscr !== null && <span className="text-[17px] text-ink">DSCR <strong className="tabular-nums">{x(r.dscr)}</strong></span>}
                </div>
                <p className="m-0 mt-3 text-[16px] leading-relaxed text-ink">{line}</p>
              </div>
            }
            full={
              <div className="grid gap-7">
                <div>
                  <p className="m-0 font-heading text-[22px] font-semibold leading-snug text-navy-deep">{priceLine}</p>
                  {gapLine && <p className="m-0 mt-2 text-[16px] text-ink">{gapLine}</p>}
                  {comfortable !== null && (
                    <p className="m-0 mt-2 text-[15px] text-slate">For more breathing room ({x(D.strongDSCR)} coverage): about {usd(comfortable)}.</p>
                  )}
                </div>
                <dl className="m-0 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {numbers.map(([k, v]) => <Stat key={k} k={k} v={v} />)}
                </dl>
                <Levers deal={deal} />
                <div className="rounded-[14px] bg-blue/5 p-5 ring-1 ring-blue/30">
                  <h3 className="m-0! font-heading text-[17px]! font-semibold text-ink">Permanent resident?</h3>
                  <p className="mt-2 mb-3 text-[15px] leading-relaxed text-ink">We have acquisition financing options for you.</p>
                  <a href="/green-card-acquisition-guide" className="inline-flex items-center gap-1.5 font-semibold text-blue! underline">
                    Read the guide for green card holders <ArrowRight className="size-4" aria-hidden="true" />
                  </a>
                </div>
                <p className="m-0 text-[13.5px] text-slate">{ASSUMPTIONS}</p>
              </div>
            }
            report={report}
            thankYou={{
              bookLabel: 'Talk through this deal with Michael',
              note: 'A deal that pencils on paper still has to get through underwriting. On a short call I’ll walk through your numbers with you and tell you honestly where a lender will push.',
              secondary: { label: 'Open your Buyer’s Checklist', href: '/buyers-checklist' }
            }}
          />
        );
      }}
    </MagnetLanding>
  );
}
