'use client';

/*
 * The Payment Relief Check (lead magnet 03). The math and every constant live
 * in lib/lead-magnets/payment-relief.ts + config; this file renders. The
 * on-page comparison and the PDF are built from the same `r`.
 */

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import MagnetLanding from '@/components/lead-magnets/MagnetLanding';
import ResultsGate from '@/components/lead-magnets/ResultsGate';
import ToolShell from '@/components/lead-magnets/ToolShell';
import type { Answers, Question } from '@/components/lead-magnets/ToolShell';
import { card, eyebrow, inputClass, quietBtn } from '@/components/lead-magnets/ui';
import { Adorned } from '@/components/debt-schedule/fields';
import { formatDollarInput, parseNumber } from '@/lib/debt-schedule/format';
import type { Report } from '@/lib/lead-magnets/lead';
import { TESTIMONIALS } from '@/lib/testimonials';
import {
  ASSUMPTIONS,
  AVOID,
  BRING,
  CALL_STEPS,
  CAVEAT,
  DEBT_TYPES,
  FREQUENCIES,
  HOW_WE_HELP,
  MAGNET_ID,
  NO_SAVINGS,
  PAYMENTS_REDUCED,
  SEVERITY,
  TRADE_OFF,
  UNDER_MIN_YEARS,
  CREDIT,
  PROFIT,
  YEARS,
  paymentRelief,
  toMonthly,
  type DebtRow,
  type DebtType,
  type Frequency,
  type Severity
} from '@/lib/lead-magnets/payment-relief';

const MAX_ROWS = 15;

/* Inputs keep the typed text; parsed only for validation and the math. */
type RowInput = { id: string; name: string; type: DebtType; balance: string; payment: string; frequency: Frequency };
const newRow = (): RowInput => ({ id: Math.random().toString(36).slice(2), name: '', type: 'mca', balance: '', payment: '', frequency: 'daily' });

const amount = (s: unknown) => (typeof s === 'string' ? parseNumber(s) : NaN);
const rowValid = (r: RowInput) => amount(r.balance) >= 0 && amount(r.payment) > 0;
const toRows = (rows: RowInput[]): DebtRow[] =>
  rows.map((r) => ({ name: r.name.trim(), type: r.type, balance: amount(r.balance), payment: amount(r.payment), frequency: r.frequency }));

const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
const pct = (n: number) => `${Math.round(n * 100)}%`;
const typeLabel = (t: DebtType) => DEBT_TYPES.find((d) => d.value === t)!.label;
const freqLabel = (f: Frequency) => FREQUENCIES.find((x) => x.value === f)!.label.toLowerCase();

const label = 'mb-1.5 block font-sans text-[13.5px] font-semibold text-ink';

function MoneyInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <Adorned symbol="$" side="left">
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        className={`${inputClass} pl-8`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={(e) => onChange(formatDollarInput(e.target.value))}
      />
    </Adorned>
  );
}

function DebtRows({ value, setValue }: { value: unknown; setValue: (v: unknown) => void }) {
  const rows = value as RowInput[];
  const update = (id: string, patch: Partial<RowInput>) => setValue(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const add = () => {
    const r = newRow();
    setValue([...rows, r]);
    setTimeout(() => document.getElementById(`pr-${r.id}-name`)?.focus());
  };
  const remove = (id: string) => {
    setValue(rows.filter((r) => r.id !== id));
    setTimeout(() => document.getElementById('pr-add')?.focus());
  };
  const select = `${inputClass} appearance-none`;

  return (
    <div className="grid gap-4">
      {rows.map((r, i) => (
        <div key={r.id} role="group" aria-labelledby={`pr-${r.id}-title`} className="rounded-[14px] bg-paper/60 p-4 ring-1 ring-line">
          <div className="mb-3 flex items-center justify-between">
            <div id={`pr-${r.id}-title`} className="font-sans text-[14px] font-semibold text-ink">Payment {i + 1}</div>
            {rows.length > 1 && (
              <button type="button" onClick={() => remove(r.id)} className={`${quietBtn} -mr-2 text-[13px]!`} aria-label={`Remove payment ${i + 1}`}>
                <Trash2 className="size-4" aria-hidden="true" /> Remove
              </button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor={`pr-${r.id}-name`} className={label}>Funder or name <span className="font-normal text-slate">(optional)</span></label>
              <input id={`pr-${r.id}-name`} maxLength={60} autoComplete="off" className={inputClass} value={r.name} onChange={(e) => update(r.id, { name: e.target.value })} />
            </div>
            <div>
              <label htmlFor={`pr-${r.id}-type`} className={label}>Type</label>
              <select id={`pr-${r.id}-type`} className={select} value={r.type} onChange={(e) => update(r.id, { type: e.target.value as DebtType })}>
                {DEBT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={`pr-${r.id}-balance`} className={label}>Remaining balance</label>
              <MoneyInput id={`pr-${r.id}-balance`} value={r.balance} onChange={(v) => update(r.id, { balance: v })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor={`pr-${r.id}-payment`} className={label}>Payment</label>
                <MoneyInput id={`pr-${r.id}-payment`} value={r.payment} onChange={(v) => update(r.id, { payment: v })} />
              </div>
              <div>
                <label htmlFor={`pr-${r.id}-freq`} className={label}>How often</label>
                <select id={`pr-${r.id}-freq`} className={select} value={r.frequency} onChange={(e) => update(r.id, { frequency: e.target.value as Frequency })}>
                  {FREQUENCIES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>
      ))}
      {rows.length < MAX_ROWS && (
        <button id="pr-add" type="button" onClick={add} className={`${quietBtn} justify-self-start text-blue! ring-1 ring-line hover:ring-blue-soft`}>
          <Plus className="size-4" aria-hidden="true" /> Add another payment
        </button>
      )}
      <p className="m-0 text-[13.5px] text-slate">Each payment needs a balance and a payment amount. A best guess is fine.</p>
    </div>
  );
}

const QUESTIONS: Question[] = [
  {
    id: 'revenue',
    kind: 'custom',
    title: 'About how much revenue does the business bring in each month?',
    help: 'Total deposits or sales in a typical month, before expenses. A round number is fine.',
    render: (value, setValue) => (
      <div className="max-w-sm">
        <label htmlFor="pr-revenue" className={label}>Monthly revenue</label>
        <MoneyInput id="pr-revenue" value={(value as string) ?? ''} onChange={setValue} />
      </div>
    ),
    isValid: (v) => amount(v) > 0
  },
  {
    id: 'debts',
    kind: 'custom',
    title: 'List your current advances and loans.',
    help: 'Include each merchant cash advance and short-term loan with a daily, weekly or monthly payment. This happens to good businesses. Seeing it all in one place is the first step.',
    render: (value, setValue) => <DebtRows value={value} setValue={setValue} />,
    isValid: (v) => Array.isArray(v) && v.length > 0 && (v as RowInput[]).every(rowValid)
  },
  {
    id: 'years',
    kind: 'single',
    title: 'How long has the business been operating?',
    options: YEARS.map((y) => ({ value: y.value, label: y.label }))
  },
  {
    id: 'annualRevenue',
    kind: 'custom',
    title: 'What was the business’s total revenue last year?',
    help: 'Your total sales for the last full year, before expenses. A round number is fine.',
    render: (value, setValue) => (
      <div className="max-w-sm">
        <label htmlFor="pr-annual" className={label}>Last year’s revenue</label>
        <MoneyInput id="pr-annual" value={(value as string) ?? ''} onChange={setValue} />
      </div>
    ),
    isValid: (v) => amount(v) > 0
  },
  {
    id: 'profit',
    kind: 'single',
    title: 'Did your most recent business tax return show a profit?',
    options: PROFIT
  },
  {
    id: 'credit',
    kind: 'single',
    title: 'About what is your personal credit score?',
    help: 'Your best estimate is fine. Nothing here checks your credit.',
    options: CREDIT
  },
  {
    // REVIEW for Michael: his question was "Have you reduced payments?"
    id: 'reduced',
    kind: 'single',
    title: 'Have any of these payments already been reduced?',
    help: 'For example, a funder agreed to lower your daily or weekly payment.',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' }
    ]
  }
];

const SEVERITY_ORDER: Severity[] = ['manageable', 'heavy', 'critical'];
const SEVERITY_COPY: Record<Severity, string> = {
  manageable: 'Under 10% of revenue. Worth keeping an eye on, but not squeezing you yet.',
  heavy: '10–20% of revenue. Payments like this start to crowd out payroll, inventory and growth.',
  critical: '20% or more of revenue. At this level payments usually decide what the business can and can’t do.'
};
const SEVERITY_TONE: Record<Severity, string> = { manageable: 'bg-blue', heavy: 'bg-amber-500', critical: 'bg-red-600' };

function SeverityMeter({ severity }: { severity: Severity }) {
  return (
    <div>
      <div className="flex gap-1.5" aria-hidden="true">
        {SEVERITY_ORDER.map((s, i) => (
          <div key={s} className={`h-2 flex-1 rounded-full ${i <= SEVERITY_ORDER.indexOf(severity) ? SEVERITY_TONE[severity] : 'bg-paper'}`} />
        ))}
      </div>
      <p className="m-0 mt-2 text-[14.5px] text-ink">
        <strong>{SEVERITY[severity]}:</strong> <span className="text-slate">{SEVERITY_COPY[severity]}</span>
      </p>
    </div>
  );
}

const MCA_QUOTE = TESTIMONIALS.find((t) => t.quote.includes('MCAs'));

export default function PaymentReliefCheckPage() {
  const [answers, setAnswers] = useState<Answers | null>(null);

  return (
    <MagnetLanding
      magnetId={MAGNET_ID}
      eyebrow="The Payment Relief Check"
      headline={<>Daily payments eating your cash flow? See what your month could look like.</>}
      subhead="List your current advances and loans. See your real monthly cost in 2 minutes — and whether there’s a better structure. No credit pull."
      bullets={[
        'See every payment added up into one honest monthly number',
        'Compare it with what longer-term financing could look like',
        'Get a straight answer from an advisor who doesn’t sell MCAs'
      ]}
      startLabel="Check My Payments"
      // shortcut: borrowed photo; swap for a report mockup (~2600x2000) when one exists.
      heroImage="/img/hero/receipts-calculator-desk.webp"
      heroImageAlt="Receipts and a calculator on a desk"
      toolHeading="What are your payments really costing you each month?"
      toolIntro="A few quick questions. Nothing here checks your credit."
    >
      {(forceMotion) => {
        if (!answers)
          return <ToolShell magnetId={MAGNET_ID} label="Payment Relief Check" tierOf={(a) => paymentRelief(amount(a.revenue), toRows(a.debts as RowInput[])).severity} questions={QUESTIONS} initialAnswers={{ debts: [newRow()] }} onComplete={setAnswers} finishLabel="See my monthly cost" forceMotion={forceMotion} />;

        const revenue = amount(answers.revenue);
        const rows = toRows(answers.debts as RowInput[]);
        const r = paymentRelief(revenue, rows);
        const rowLine = (d: DebtRow, i: number) =>
          `${d.name || `Payment ${i + 1}`} (${typeLabel(d.type)}): ${usd(d.payment)} ${freqLabel(d.frequency)} = ${usd(toMonthly(d.payment, d.frequency))}/month, ${usd(d.balance)} remaining`;

        const under = answers.years === 'under-2';
        const reduced = answers.reduced === 'yes';
        const months = (m: number) => (m < 1 ? 'under a month' : `about ${Math.round(m)} month${Math.round(m) === 1 ? '' : 's'}`);
        const cents = Math.round(r.pctOfRevenue * 100);
        const dollar =
          r.leftAfterPayments > 0
            ? `Out of every $1 the business brings in, ${cents}¢ goes to these payments before payroll, rent or inventory. That leaves ${usd(r.leftAfterPayments)} of your monthly revenue for everything else.`
            : `These payments add up to more than your monthly revenue: ${cents}¢ for every $1 that comes in.`;
        const rankedLines = r.ranked.map(
          (d) =>
            `${d.name || `Payment ${d.index + 1}`}: ${usd(d.monthly)}/month, ${pct(d.monthly / r.totalMonthly)} of the total` +
            (d.balance > 0 ? `, paid off in ${months(d.monthsLeft)} at this pace` : '')
        );
        const comparison = r.hasRelief
          ? `Refinanced over a longer term, the same ${usd(r.totalBalance)} balance could look like ${usd(r.refiLow)} to ${usd(r.refiHigh)} a month: about ${usd(r.reliefLow)} to ${usd(r.reliefHigh)} less going out every month.`
          : `${NO_SAVINGS} Refinanced over a longer term, the same balance would be about ${usd(r.refiLow)} to ${usd(r.refiHigh)} a month.`;
        const tradeOff = `${TRADE_OFF} Over the full term you'd repay about ${usd(r.totalRepaidLow)} to ${usd(r.totalRepaidHigh)}, against the ${usd(r.totalBalance)} you have left now, which at today's pace is paid off in ${months(r.payoffMonths)}.`;
        const howWeHelp = [under ? UNDER_MIN_YEARS : HOW_WE_HELP, ...(reduced ? [PAYMENTS_REDUCED] : [])].join(' ');

        const report: Report = {
          magnetName: 'The Payment Relief Check',
          headline: `${usd(r.totalMonthly)}/month: ${pct(r.pctOfRevenue)} of revenue`,
          summary: `You're sending ${usd(r.totalMonthly)} a month to your current advances and loans, ${pct(r.pctOfRevenue)} of your ${usd(revenue)} monthly revenue. Severity: ${SEVERITY[r.severity]}. ${SEVERITY_COPY[r.severity]}`,
          sections: [
            { heading: 'Where every dollar goes', body: dollar },
            { heading: 'Your payments, heaviest first', items: rankedLines },
            {
              heading: 'Your current payments vs. an illustrative refinance',
              body: `${comparison} ${ASSUMPTIONS}`,
              items: [
                `Current: ${usd(r.totalMonthly)}/month`,
                `Refinanced (illustrative): ${usd(r.refiLow)} to ${usd(r.refiHigh)}/month`,
                ...(r.hasRelief ? [`Monthly relief: about ${usd(r.reliefLow)} to ${usd(r.reliefHigh)}`] : [])
              ]
            },
            { heading: 'The trade-off', body: tradeOff },
            { heading: 'Important', body: CAVEAT },
            { heading: 'How this gets solved', body: howWeHelp },
            { heading: 'What happens next', items: CALL_STEPS },
            { heading: 'What to avoid in the meantime', items: AVOID },
            { heading: 'What to have ready', items: BRING }
          ]
        };

        const outputs: Record<string, string | number> = {
          monthlyRevenue: Math.round(revenue),
          totalMonthly: Math.round(r.totalMonthly),
          totalBalance: Math.round(r.totalBalance),
          pctOfRevenue: pct(r.pctOfRevenue),
          refiMonthly: `${usd(r.refiLow)} to ${usd(r.refiHigh)}`,
          monthlyRelief: `${usd(r.reliefLow)} to ${usd(r.reliefHigh)}`,
          payoffMonthsAtCurrentPace: Math.round(r.payoffMonths),
          yearsInBusiness: YEARS.find((y) => y.value === answers.years)?.label ?? '—',
          paymentsReduced: reduced ? 'Yes' : 'No',
          annualRevenueLastYear: Math.round(amount(answers.annualRevenue)),
          profitOnLastTaxReturn: PROFIT.find((o) => o.value === answers.profit)?.label ?? '—',
          creditScore: CREDIT.find((o) => o.value === answers.credit)?.label ?? '—',
          assumptions: ASSUMPTIONS
        };
        rows.forEach((d, i) => (outputs[`debt_${i + 1}`] = rowLine(d, i)));

        const max = Math.max(r.totalMonthly, r.refiHigh);
        const h3 = 'm-0! mb-3! font-heading text-[20px]! font-semibold text-ink';
        const list = 'm-0 grid gap-2 pl-5 text-[15px] leading-relaxed text-ink';

        return (
          <ResultsGate
            result={{ magnetId: MAGNET_ID, tier: r.severity, score: null, priority: 'hot', flags: ['mca', ...(under ? ['under-2-years'] : []), ...(reduced ? ['payments-reduced'] : [])], outputs }}
            unlockLabel="Show me my full comparison"
            phoneHint="Ariel from our team will call you, usually within 15 minutes during office hours (Mon–Fri, 8:30 AM – 5:00 PM Central), to walk through your options."
            teaser={
              <div className={card}>
                <div className={eyebrow}>Your monthly cost</div>
                <p className="m-0 mt-2 font-heading text-[24px] font-semibold leading-snug text-navy-deep sm:text-[28px]">
                  You&rsquo;re sending <span className="text-blue">{usd(r.totalMonthly)}/month</span> to your current advances and loans.
                </p>
                <p className="m-0 mt-2 text-[17px] text-ink">
                  That&rsquo;s <strong>{pct(r.pctOfRevenue)}</strong> of your monthly revenue.
                </p>
                <div className="mt-6">
                  <SeverityMeter severity={r.severity} />
                </div>
              </div>
            }
            full={
              <div className="grid gap-7">
                <div>
                  <h3 className={h3}>Where every dollar goes</h3>
                  <p className="m-0 text-[15.5px] leading-relaxed text-ink">{dollar}</p>
                </div>

                <div>
                  <h3 className={h3}>Your payments, heaviest first</h3>
                  <ol className={list}>
                    {rankedLines.map((l) => <li key={l}>{l}</li>)}
                  </ol>
                </div>

                <div>
                  <h3 className={h3}>Your month, side by side</h3>
                  <dl className="m-0 grid gap-4">
                    {[
                      { label: 'What you pay now', value: r.totalMonthly, shown: `${usd(r.totalMonthly)}/mo`, tone: 'bg-navy-deep' },
                      { label: 'Refinanced (illustrative)', value: r.refiHigh, shown: `${usd(r.refiLow)}–${usd(r.refiHigh)}/mo`, tone: 'bg-blue' }
                    ].map((b) => (
                      <div key={b.label}>
                        <div className="flex justify-between gap-4 text-[14.5px]">
                          <dt className="font-semibold text-ink">{b.label}</dt>
                          <dd className="m-0 font-semibold text-ink tabular-nums">{b.shown}</dd>
                        </div>
                        <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-paper" aria-hidden="true">
                          <div className={`h-full rounded-full ${b.tone}`} style={{ width: `${max ? (b.value / max) * 100 : 0}%` }} />
                        </div>
                      </div>
                    ))}
                  </dl>
                  {r.hasRelief ? (
                    <div className="mt-5 rounded-[14px] bg-blue/5 p-4 ring-1 ring-blue/30">
                      <div className="text-[13px] text-slate">Less going out every month</div>
                      <div className="font-heading text-[24px] font-semibold text-navy-deep tabular-nums">
                        {usd(r.reliefLow)} to {usd(r.reliefHigh)}
                      </div>
                    </div>
                  ) : (
                    <p className="mt-4 mb-0 text-[15px] font-semibold text-ink">{NO_SAVINGS}</p>
                  )}
                  <p className="mt-3 mb-0 text-[13.5px] text-slate">{ASSUMPTIONS}</p>
                  <p className="mt-3 mb-0 text-[15px] leading-relaxed text-ink">
                    <strong>The trade-off.</strong> {tradeOff}
                  </p>
                </div>

                <p className="m-0 rounded-[14px] bg-amber-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-amber-300" role="note">
                  <strong>{CAVEAT.split('. ')[0]}.</strong> {CAVEAT.split('. ').slice(1).join('. ')}
                </p>

                <div>
                  <h3 className={h3}>How this gets solved</h3>
                  <p className="m-0 text-[15.5px] leading-relaxed text-ink">{howWeHelp}</p>
                </div>

                <div>
                  <h3 className={h3}>What happens next</h3>
                  <ol className={list}>
                    {CALL_STEPS.map((l) => <li key={l}>{l}</li>)}
                  </ol>
                </div>

                <div className="grid gap-7 sm:grid-cols-2">
                  <div>
                    <h3 className={h3}>What to avoid in the meantime</h3>
                    <ul className={list}>
                      {AVOID.map((l) => <li key={l}>{l}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h3 className={h3}>What to have ready</h3>
                    <ul className={list}>
                      {BRING.map((l) => <li key={l}>{l}</li>)}
                    </ul>
                  </div>
                </div>

                {MCA_QUOTE && (
                  <figure className="m-0 border-l-4 border-blue pl-5">
                    <blockquote className="m-0 text-[15.5px] leading-relaxed text-ink italic">
                      &ldquo;{MCA_QUOTE.quote.split('\n\n').find((p) => p.includes('MCAs'))}&rdquo;
                    </blockquote>
                    <figcaption className="mt-2 text-[13.5px] text-slate">
                      {MCA_QUOTE.name}, {MCA_QUOTE.role}
                    </figcaption>
                  </figure>
                )}
              </div>
            }
            report={report}
            thankYou={{
              bookLabel: 'Talk to Michael this week',
              note: 'This happens to good businesses, and it’s usually fixable. Ariel from my team will call you shortly. I don’t sell MCAs: we’ll tell you honestly whether refinancing or paying them off is realistic for you.',
              secondary: { label: 'Build your full debt schedule', href: '/debt-schedule' }
            }}
          />
        );
      }}
    </MagnetLanding>
  );
}
