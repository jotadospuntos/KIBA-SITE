'use client';

/*
 * /dscr-calculator — the calculator's own page. Laid out like /book-rr: the
 * tool sits in the hero's right column (where other pages have the image
 * panel), so it's above the fold on desktop and the site-wide hero height is
 * kept. Like /book-rr the hero grows past 880px when slide 2 is open; that's
 * min-height doing its job, not a bug.
 *
 * The calculator itself is components/dscr/DscrCalculator, which is built to
 * be dropped into any page (and later the embed route).
 *
 * LEAD MAGNET `dscr-borrowing-power` (handoff 02): the DSCR stays free and
 * unchanged; the borrowing-power estimate sits below the hero behind
 * ResultsGate. The 1.25x target and the DSCR bands appear only there (decided).
 */

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowDown } from 'lucide-react';
import '../home.css';
import SiteNav from '@/components/SiteNav/SiteNav';
import SiteFooter from '@/components/SiteFooter/SiteFooter';
import Reveal from '@/components/Reveal/Reveal';
import GradientBlob from '@/components/GradientBlob/GradientBlob';
import DscrCalculator, { type DscrResult } from '@/components/dscr/DscrCalculator';
import { floorDscr, formatDscr } from '@/lib/dscr/calc';
import ResultsGate from '@/components/lead-magnets/ResultsGate';
import { card, eyebrow } from '@/components/lead-magnets/ui';
import { ASSUMPTIONS, BANDS, NO_EARNINGS, OVER_LEVERAGED, borrowingPower } from '@/lib/lead-magnets/borrowing-power';
import type { Report } from '@/lib/lead-magnets/lead';
import { captureAttribution, track } from '@/lib/lead-magnets/track';
import { TestimonialsSection } from '@/components/ui/testimonial-v2';
import { useMotionPreference } from '@/lib/useMotionPreference';

const SplitText = dynamic(() => import('@/components/SplitText/SplitText'), { ssr: true });

function Check() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#6d94f5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5" /></svg>
  );
}

/* Definitions only. No "lenders want 1.25+" style thresholds: those are
   lending claims and need to come from the business. */
const EXPLAINERS = [
  {
    title: 'What DSCR measures',
    body: 'Debt service coverage ratio compares what your business earns to what it owes in loan payments each year. A 1.00x means earnings exactly cover the payments.'
  },
  {
    title: 'Why EBITDA',
    body: 'EBITDA starts from net income and adds back interest, depreciation and amortization, so it shows the cash your operations generate before financing costs and non-cash expenses.'
  },
  {
    title: 'Why the payments',
    body: 'Annual debt service is every monthly loan payment added up and multiplied by twelve. Daily and weekly MCA debits are converted to a monthly figure first.'
  }
];

const MAGNET_ID = 'dscr-borrowing-power';

const usd = (n: number) => (n < 0 ? '-$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US');

/* One source for the on-page report and the PDF, so they can't disagree. */
function buildReport({ ebitda, annualDebtService }: DscrResult): { bp: ReturnType<typeof borrowingPower>; report: Report } {
  const bp = borrowingPower(ebitda, annualDebtService);
  const headline = bp.amount
    ? `Your cash flow may support roughly ${usd(bp.amount)} in new term debt.`
    : 'No room for new payments right now';
  return {
    bp,
    report: {
      magnetName: 'Borrowing Power Report',
      headline,
      summary: bp.amount
        ? `A likely range is ${usd(bp.range!.low)} to ${usd(bp.range!.high)}. ${ASSUMPTIONS}`
        : bp.overLeveraged ? OVER_LEVERAGED : NO_EARNINGS,
      sections: [
        {
          heading: 'How we estimated it',
          items: [
            `EBITDA: ${usd(ebitda)}`,
            `Current annual debt payments: ${usd(annualDebtService)}`,
            `Your DSCR: ${bp.dscr === null ? 'no existing debt service' : `${formatDscr(bp.dscr)}x. ${BANDS[bp.tier]}`}`,
            `Most your cash flow could carry each year at the coverage target: ${usd(bp.maxAnnualDS)}`,
            `Room left for new payments: ${bp.availableAnnual > 0 ? `${usd(bp.monthlyCapacity)} a month` : 'none'}`,
            ASSUMPTIONS
          ]
        },
        {
          heading: 'What would raise it',
          items: [
            'Higher reported income. Lenders work from the tax return, so income that isn’t reported can’t be counted.',
            'Paying off small debts with large payments. A small balance on a short term can take up a lot of your coverage.',
            'Longer terms on existing debt. Stretching a payment out lowers it and frees up room.'
          ]
        }
      ]
    }
  };
}

export default function DscrCalculatorPage() {
  const { forceMotion } = useMotionPreference();
  /* The last valid result. With no current one (an invalid amount, Start over)
     the section is hidden, not unmounted, so an unlocked report doesn't ask for
     their details again and old numbers never show beside new inputs. */
  const [result, setResult] = useState<DscrResult | null>(null);
  const [current, setCurrent] = useState(false);
  const started = useRef(false);
  const completed = useRef(false);

  useEffect(() => {
    captureAttribution();
    track('lm_view', { magnet_id: MAGNET_ID });
  }, []);

  function onResult(r: DscrResult | null) {
    setCurrent(r !== null);
    if (r) setResult(r);
  }

  const built = result && buildReport(result);

  /* Once, when a debt field is left with a DSCR on screen (not per keystroke, when
     the tier is still changing), or at unlock for a business with no debt. */
  function complete() {
    if (completed.current || !built) return;
    completed.current = true;
    track('lm_complete', { magnet_id: MAGNET_ID, tier: built.bp.tier });
  }

  return (
    <>
      <SiteNav />

      <header className="hero">
        <svg className="hero-watermark" viewBox="0 0 152 172" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#2563eb" d="M76 0 L152 172 H0 Z" /></svg>
        <div className="wrap"><div className="hero-inner">
          {/* Pinned to the top in the two-column layout: step two makes the card
              much taller than this copy, and centred it floated halfway down.
              (Sticky was tried; .hero's overflow clipping defeats it.) */}
          <div className="min-[921px]:self-start min-[921px]:pt-10">
            <div className="eyebrow hero-eyebrow">Free DSCR Calculator</div>
            <SplitText
              tag="h1"
              splitType="words, chars"
              from={{ opacity: 0, y: 40 }}
              to={{ opacity: 1, y: 0 }}
              duration={1.1}
              delay={18}
              ease="power3.out"
              forceMotion={forceMotion}
            >
              Know your DSCR before a lender does&nbsp;&mdash;<br />and how much you can borrow.
            </SplitText>
            <Reveal as="p" className="hero-sub reveal" style={{ transitionDelay: '0.10s' }}>
              Debt service coverage is one of the first numbers a lender looks at. Work out yours in two
              steps: your EBITDA from your latest tax return, then your monthly debt payments.
            </Reveal>
            <Reveal as="ul" className="klist on-dark reveal" style={{ maxWidth: '470px', margin: 0, transitionDelay: '0.18s' }}>
              <li><Check />Takes about two minutes, with your tax return in front of you.</li>
              <li><Check />See your estimated borrowing power.</li>
              <li><Check />The math runs in your browser. Nothing is sent to us unless you unlock the report.</li>
              <li><Check />Stuck on a number? &ldquo;Need help?&rdquo; on step two shows your options.</li>
            </Reveal>
          </div>

          <Reveal
            className="reveal"
            style={{ transitionDelay: '0.14s', position: 'relative', zIndex: 1 }}
            onFocusCapture={() => {
              if (started.current) return;
              started.current = true;
              track('lm_start', { magnet_id: MAGNET_ID });
            }}
            onBlurCapture={() => {
              if (current && built?.bp.dscr != null) complete();
            }}
          >
            <DscrCalculator
              forceMotion={forceMotion}
              onResult={onResult}
              resultAction={
                <a href="#borrowing-power" className="mt-4 inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-blue-soft! underline-offset-4 hover:underline">
                  See your estimated borrowing power
                  <ArrowDown className="size-4" aria-hidden="true" />
                </a>
              }
            />
          </Reveal>
        </div></div>
      </header>

      {built && (
        <section id="borrowing-power" className="scroll-mt-20" style={current ? undefined : { display: 'none' }}>
          <div className="wrap" style={{ maxWidth: 760 }}>
            <Reveal className="section-head reveal">
              <div className="eyebrow">Borrowing Power</div>
              <h2>How much could you borrow?</h2>
              <p>Your DSCR tells a lender how well you cover today&rsquo;s payments. This estimates the new term debt your cash flow may support.</p>
            </Reveal>
            <ResultsGate
              onUnlock={complete}
              result={{
                magnetId: MAGNET_ID,
                tier: built.bp.tier,
                score: built.bp.dscr === null ? null : floorDscr(built.bp.dscr),
                priority: built.bp.priority,
                flags: built.bp.overLeveraged ? ['over-leveraged'] : [],
                outputs: {
                  ...result!.inputs,
                  ebitda: result!.ebitda,
                  annual_debt_service: result!.annualDebtService,
                  dscr: built.bp.dscr === null ? 'none' : formatDscr(built.bp.dscr),
                  borrowing_power: built.bp.amount ?? 0,
                  borrowing_power_range: built.bp.range ? `${built.bp.range.low}-${built.bp.range.high}` : 'none',
                  assumptions: ASSUMPTIONS
                }
              }}
              teaser={
                <div className={card}>
                  <div className={eyebrow}>Your Borrowing Power Report</div>
                  <p className="mb-0 mt-2 text-[15.5px] leading-relaxed text-slate">
                    Based on your EBITDA of {usd(result!.ebitda)} and {usd(result!.annualDebtService)} a year in current debt
                    payments, we&rsquo;ve estimated how much new term debt your cash flow may support, with every assumption shown.
                  </p>
                </div>
              }
              full={
                <>
                  <h3 className="m-0! font-heading text-[24px]! font-semibold leading-snug text-navy-deep">{built.report.headline}</h3>
                  <p className="mb-0 mt-3 text-[15.5px] leading-relaxed text-slate">{built.report.summary}</p>
                  {built.report.sections.map((s) => (
                    <div key={s.heading} className="mt-6">
                      <h4 className="m-0! mb-2! font-heading text-[17px]! font-semibold text-ink">{s.heading}</h4>
                      <ul className="m-0 grid list-disc! gap-1.5 pl-5! text-[15px] leading-relaxed text-ink">
                        {s.items!.map((i) => <li key={i}>{i}</li>)}
                      </ul>
                    </div>
                  ))}
                </>
              }
              report={built.report}
              thankYou={{
                note: 'Thanks for running your numbers. An estimate is a starting point; a short call is where we look at what a lender will actually see in your file, and what would move the number.',
                secondary: { label: 'Rather talk to whoever’s free? Book an advisor', href: '/book-rr' }
              }}
            />
          </div>
        </section>
      )}

      <section className="section-alt">
        <div className="wrap">
          <Reveal className="section-head reveal">
            <div className="eyebrow">How It Works</div>
            <h2>What goes into the number</h2>
            <p>The same calculation our advisors run when they review a client&rsquo;s file.</p>
          </Reveal>
          <div className="benefits-grid">
            {EXPLAINERS.map((item, i) => (
              <Reveal className="benefit-card reveal" key={item.title}>
                <div className="benefit-icon"><span style={{ fontFamily: "'General Sans','Instrument Sans',sans-serif", fontWeight: '700', fontSize: '19px', color: '#fff' }}>{i + 1}</span></div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <TestimonialsSection
        heading="Trusted through every step"
        intro="Business owners and referral partners on what it’s actually like to work with KIBA."
      />

      <section className="cta-band" id="talk">
        <GradientBlob />
        <Reveal className="wrap cta-band-inner reveal">
          <h2>Want a second pair of eyes on it?</h2>
          <p>Talk your numbers through with a KIBA advisor &mdash; no pressure, no obligation.</p>
          <div className="cta-band-actions">
            <a href="/book-rr" className="btn btn-primary">Start the Conversation</a>
            <a href="tel:2512108445" className="btn btn-ghost">Call Our Team</a>
          </div>
          <div className="contact-row">
            <a className="contact-item" href="tel:2512108445"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.4 2.1L8 9.9a16 16 0 0 0 6 6l1.4-1.4a2 2 0 0 1 2.1-.4c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.8 2Z" /></svg>251-210-8445</a>
            <a className="contact-item" href="mailto:info@kibadvisors.com"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>info@kibadvisors.com</a>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </>
  );
}
