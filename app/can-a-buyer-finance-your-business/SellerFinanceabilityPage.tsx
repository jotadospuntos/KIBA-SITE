'use client';

/*
 * Can a Buyer Finance Your Business? (lead magnet 09). Math and constants live
 * in lib/lead-magnets/seller-financeability.ts + the shared price solver; this
 * file renders. The teaser, the full view and the PDF are built from the same `r`.
 */

import { useState, type ReactNode } from 'react';
import MagnetLanding from '@/components/lead-magnets/MagnetLanding';
import ResultsGate from '@/components/lead-magnets/ResultsGate';
import ToolShell from '@/components/lead-magnets/ToolShell';
import type { Answers, Question } from '@/components/lead-magnets/ToolShell';
import { card, eyebrow, inputClass } from '@/components/lead-magnets/ui';
import { Adorned } from '@/components/debt-schedule/fields';
import { formatMoneyInput, parseNumber } from '@/lib/debt-schedule/format';
import { leadMagnetConfig } from '@/lib/lead-magnets/config';
import type { Report } from '@/lib/lead-magnets/lead';
import {
  ASSUMPTIONS,
  MAGNET_ID,
  PRIORITY,
  SELLER_DISCLAIMER,
  VERDICT,
  financeability,
  verdictLine,
  type Timeline,
  type Trend,
  type Verdict
} from '@/lib/lead-magnets/seller-financeability';

const broker = leadMagnetConfig.sellerCTA === 'partner-broker';

type Form = Record<string, string | boolean>;
const num = (s: unknown) => (typeof s === 'string' ? parseNumber(s) : NaN);
const blank = (s: unknown) => typeof s !== 'string' || s.trim() === '';
const usd = (n: number) => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const label = 'mb-1.5 block font-sans text-[13.5px] font-semibold text-ink';
const hint = 'mb-1.5 text-[13px] leading-snug text-slate';

function Fields({ value, setValue, children }: { value: unknown; setValue: (v: unknown) => void; children: (f: Form, set: (k: string, v: string | boolean) => void) => ReactNode }) {
  const f = (value ?? {}) as Form;
  return <div className="grid gap-5">{children(f, (k, v) => setValue({ ...f, [k]: v }))}</div>;
}

function Money({ f, set, k, title, help, optional, disabled }: { f: Form; set: (k: string, v: string) => void; k: string; title: string; help?: string; optional?: boolean; disabled?: boolean }) {
  return (
    <div>
      <label htmlFor={`sf-${k}`} className={label}>{title} {optional && <span className="font-normal text-slate">(optional)</span>}</label>
      {help && <p className={hint}>{help}</p>}
      <Adorned symbol="$" side="left">
        <input id={`sf-${k}`} inputMode="decimal" autoComplete="off" disabled={disabled} className={`${inputClass} pl-8 disabled:opacity-50`} value={(f[k] as string) ?? ''}
          onChange={(e) => set(k, e.target.value)} onBlur={(e) => set(k, formatMoneyInput(e.target.value))} />
      </Adorned>
    </div>
  );
}

const Check = ({ checked, onChange, children }: { checked: boolean; onChange: (b: boolean) => void; children: ReactNode }) => (
  <label className="flex cursor-pointer items-center gap-2 text-[14.5px] text-ink">
    <input type="checkbox" className="size-4 accent-blue" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    {children}
  </label>
);

const INDUSTRIES = ['Construction & trades', 'Healthcare', 'Manufacturing', 'Professional services', 'Restaurant & food', 'Retail & e-commerce', 'Transportation & logistics', 'Home & personal services', 'Other'];
const optOk = (s: unknown) => blank(s) || num(s) > 0;

const QUESTIONS: Question[] = [
  {
    id: 'asking',
    kind: 'custom',
    title: 'What’s your asking price?',
    help: 'Include real estate if it’s part of the sale. Not priced yet? We’ll just show you the range.',
    render: (v, setV) => (
      <Fields value={v} setValue={setV}>
        {(f, set) => (
          <>
            <Money f={f} set={set} k="price" title="Asking price" disabled={f.unsure === true} />
            <Check checked={f.unsure === true} onChange={(b) => set('unsure', b)}>I’m not sure yet</Check>
          </>
        )}
      </Fields>
    ),
    isValid: (v) => (v as Form)?.unsure === true || num((v as Form)?.price) > 0
  },
  {
    id: 'sde',
    kind: 'custom',
    title: 'Your seller’s discretionary earnings (SDE), last three years.',
    help: 'SDE = net profit + your own salary and perks + interest, depreciation and one-time expenses. It’s what one full-time owner takes out of the business. Your CPA or broker may already have it.',
    render: (v, setV) => (
      <Fields value={v} setValue={setV}>
        {(f, set) => (
          <>
            <Money f={f} set={set} k="y1" title="Most recent year" />
            <Money f={f} set={set} k="y2" title="The year before" optional />
            <Money f={f} set={set} k="y3" title="Two years before" optional />
          </>
        )}
      </Fields>
    ),
    isValid: (v) => num((v as Form)?.y1) > 0 && optOk((v as Form)?.y2) && optOk((v as Form)?.y3)
  },
  {
    id: 'trend',
    kind: 'single',
    title: 'How is revenue trending?',
    options: [
      { value: 'growing', label: 'Growing' },
      { value: 'flat', label: 'About flat' },
      { value: 'declining', label: 'Declining' }
    ]
  },
  {
    id: 're',
    kind: 'custom',
    title: 'Is real estate included in the sale?',
    help: 'Lenders finance a building or land on longer terms than the business itself.',
    render: (v, setV) => (
      <Fields value={v} setValue={setV}>
        {(f, set) => (
          <>
            <Check checked={f.included === true} onChange={(b) => set('included', b)}>Yes, real estate is part of the sale</Check>
            {f.included === true && <Money f={f} set={set} k="value" title="Its value" />}
          </>
        )}
      </Fields>
    ),
    isValid: (v) => (v as Form)?.included !== true || num((v as Form)?.value) > 0
  },
  {
    id: 'industry',
    kind: 'custom',
    title: 'What industry is the business in?',
    help: 'Optional. It helps us read your results; it doesn’t change the math.',
    render: (v, setV) => (
      <div>
        <label htmlFor="sf-industry" className={label}>Industry <span className="font-normal text-slate">(optional)</span></label>
        <select id="sf-industry" className={inputClass} value={(v as string) ?? ''} onChange={(e) => setV(e.target.value)}>
          <option value="">Choose one</option>
          {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
        </select>
      </div>
    ),
    isValid: () => true
  },
  {
    id: 'timeline',
    kind: 'single',
    title: 'When are you thinking of selling?',
    options: [
      { value: '12mo', label: 'Within 12 months' },
      { value: '1-3yr', label: 'In 1–3 years' },
      { value: 'curious', label: 'Just curious' }
    ]
  }
];

const TONE: Record<Verdict, { dot: string; text: string }> = {
  within: { dot: 'bg-emerald-600', text: 'text-emerald-700' },
  'slightly-above': { dot: 'bg-amber-500', text: 'text-amber-700' },
  above: { dot: 'bg-red-600', text: 'text-red-700' },
  'range-only': { dot: 'bg-blue', text: 'text-navy-deep' }
};

const WAYS = [
  'Increase documented SDE: the earnings a lender can verify on tax returns are the earnings a buyer can borrow against.',
  'Offer a seller note: carrying part of the price lowers what the buyer has to borrow.',
  'Reduce owner dependence: a business that runs without you is easier to finance and to hand over.',
  'Clean up add-back documentation: every add-back you can prove with records counts toward SDE.'
];

const Stat = ({ k, v }: { k: string; v: string }) => (
  <div className="rounded-[14px] bg-paper/60 p-4 ring-1 ring-line">
    <dt className="text-[13px] text-slate">{k}</dt>
    <dd className="m-0 font-heading text-[20px] font-semibold text-navy-deep tabular-nums">{v}</dd>
  </div>
);

export default function SellerFinanceabilityPage() {
  const [answers, setAnswers] = useState<Answers | null>(null);

  return (
    <MagnetLanding
      magnetId={MAGNET_ID}
      eyebrow="For business owners"
      headline={<>Most business sales die in underwriting. Would yours survive?</>}
      subhead="See the price range a buyer could actually finance for your business — in 3 minutes, from lenders who’ve seen thousands of deals. No credit pull."
      bullets={['Your estimated financeable price range', 'Whether your asking price fits — and by how much', 'What would raise the price buyers can pay']}
      startLabel="Check My Business"
      // shortcut: borrowed photo; swap for a report mockup (~2600x2000) when one exists.
      heroImage="/img/hero/storefront-owner.webp"
      heroImageAlt="A business owner standing in front of their shop"
      toolHeading="Can a buyer finance your price?"
      toolIntro="Six quick steps. Nothing here checks your credit."
    >
      {(forceMotion) => {
        if (!answers)
          return <ToolShell magnetId={MAGNET_ID} label="Seller Financeability Check" questions={QUESTIONS} onComplete={setAnswers} finishLabel="Check my business" forceMotion={forceMotion} />;

        const a = answers.asking as Form, s = answers.sde as Form, re = (answers.re ?? {}) as Form;
        const trend = answers.trend as Trend;
        const timeline = answers.timeline as Timeline;
        const industry = (answers.industry as string) || '';
        const askingPrice = a.unsure === true ? null : num(a.price);
        const sde = [s.y1, s.y2, s.y3].filter((y) => !blank(y)).map(num);
        const realEstate = re.included === true ? num(re.value) : 0;
        const r = financeability({ askingPrice, sde, trend, realEstate });
        const line = verdictLine(r, trend);

        const range = r.priceHigh === null ? null : `${usd(r.priceLow ?? 0)}–${usd(r.priceHigh)}`;
        const rangeLine = range === null ? 'With this cash flow, a typical buyer couldn’t finance a purchase at any price.' : `A buyer could likely finance ${range}.`;
        const gapLine =
          askingPrice === null || r.gap === null ? ''
          : r.gap > 0 ? `Your asking price is ${usd(r.gap)} above that range.`
          : askingPrice >= (r.priceLow ?? 0) ? 'Your asking price is within that range.'
          : 'Your asking price is below that range.';

        const stats: [string, string][] = [
          ['Asking price', askingPrice === null ? 'Not set yet' : usd(askingPrice)],
          ['Financeable range', range ?? 'None'],
          ...(r.gap ? [['Gap', usd(r.gap)] as [string, string]] : []),
          ['SDE used', usd(r.sdeUsed)],
          ['Left for debt after buyer’s salary', usd(r.cashForDebt)]
        ];

        const report: Report = {
          magnetName: 'Financeability Report',
          headline: range ? `${VERDICT[r.verdict]}: ${range}` : VERDICT[r.verdict],
          summary: `${line} ${rangeLine} ${gapLine}`.trim(),
          sections: [
            { heading: 'Your numbers', items: stats.map(([k, v]) => `${k}: ${v}`) },
            {
              heading: 'What you entered',
              items: [
                `SDE: ${sde.map(usd).join(', ')} (most recent first)`,
                `Revenue trend: ${trend}`,
                `Real estate in the sale: ${realEstate ? usd(realEstate) : 'none'}`,
                ...(industry ? [`Industry: ${industry}`] : [])
              ]
            },
            { heading: 'Ways to close the gap', items: WAYS },
            { heading: 'Assumptions', body: `${ASSUMPTIONS} ${SELLER_DISCLAIMER}` },
            {
              heading: 'Your next step',
              body: broker
                ? 'We’ll introduce you to a trusted business broker who can help you price and structure a sale a buyer can finance.'
                : 'Talk with Michael about structuring a financeable sale. A short call can show which changes move your range the most.'
            }
          ]
        };

        const outputs: Record<string, string | number | boolean> = {
          verdict: VERDICT[r.verdict],
          askingPrice: askingPrice === null ? 'not sure yet' : Math.round(askingPrice),
          sdeYears: sde.map((n) => Math.round(n)).join(', '),
          sdeUsed: Math.round(r.sdeUsed),
          revenueTrend: trend,
          realEstate: Math.round(realEstate),
          industry: industry || 'not given',
          timeline,
          priceLow: r.priceLow ?? 'none',
          priceHigh: r.priceHigh ?? 'none',
          gap: r.gap ?? 'n/a',
          assumptions: ASSUMPTIONS
        };

        // shortcut: GHL tags come out as tier:<verdict> and flag:timeline-<x> (the shared tag convention), not the handoff's verdict:/timeline: prefixes.
        const flags = [`timeline-${timeline}`, ...(trend === 'declining' ? ['declining'] : []), ...(broker ? ['handoff-broker'] : [])];

        return (
          <ResultsGate
            result={{ magnetId: MAGNET_ID, tier: r.verdict, score: r.priceHigh, priority: PRIORITY[timeline], flags, outputs }}
            unlockLabel={broker ? 'Get my report + a broker introduction' : 'Get my full Financeability Report'}
            teaser={
              <div className={card}>
                <div className={eyebrow}>Your result</div>
                <div className="mt-3">
                  <span className={`inline-flex items-center gap-2 font-heading text-[22px] font-semibold ${TONE[r.verdict].text}`}>
                    <span className={`size-3.5 rounded-full ${TONE[r.verdict].dot}`} aria-hidden="true" />
                    {VERDICT[r.verdict]}
                  </span>
                </div>
                <p className="m-0 mt-3 text-[16px] leading-relaxed text-ink">{line}</p>
              </div>
            }
            full={
              <div className="grid gap-7">
                <div>
                  <p className="m-0 font-heading text-[22px] font-semibold leading-snug text-navy-deep">{rangeLine}</p>
                  {gapLine && <p className="m-0 mt-2 text-[16px] text-ink">{gapLine}</p>}
                </div>
                <dl className="m-0 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {stats.map(([k, v]) => <Stat key={k} k={k} v={v} />)}
                </dl>
                <div>
                  <h3 className="m-0! mb-3! font-heading text-[20px]! font-semibold text-ink">Ways to close the gap</h3>
                  <ul className="m-0 grid gap-2 pl-5 text-[15px] leading-relaxed text-ink">
                    {WAYS.map((w) => <li key={w}>{w}</li>)}
                  </ul>
                </div>
                <p className="m-0 text-[13.5px] text-slate">{ASSUMPTIONS} {SELLER_DISCLAIMER}</p>
              </div>
            }
            report={report}
            thankYou={{
              bookLabel: broker ? 'Or talk with Michael first' : 'Talk with Michael about structuring a financeable sale',
              note: broker
                ? 'Thanks for checking your business. We’ll be in touch to introduce you to a business broker we trust, someone who prices deals a buyer can actually finance.'
                : 'A price only holds if a buyer can get it financed. On a short call I’ll walk through your numbers and show you what lenders will look at, before a buyer’s lender does.',
              // shortcut: for 1-3yr / curious sellers, point this at the Exit Readiness Scorecard (/exit-readiness, handoff 10) once it exists.
              secondary: { label: 'How buyers finance a business', href: '/capital-solutions/business-acquisition-loans' }
            }}
          />
        );
      }}
    </MagnetLanding>
  );
}
