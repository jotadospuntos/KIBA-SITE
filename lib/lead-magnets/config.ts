/*
 * leadMagnetConfig — every assumption a lead-magnet tool uses. No tool may
 * hard-code a rate, term, threshold or URL; it reads it from here.
 *
 * CONFIRM = Michael confirms the number (and updates it when rates move).
 * VERIFY  = a lender / SBA rule that must be checked before launch.
 *
 * These are estimate inputs for calculators, not quotes. Anything shown to a
 * visitor is labelled as an estimate (components/lead-magnets/Disclaimer).
 */

export const leadMagnetConfig = {
  rates: {
    sbaTermRate: 0.105, // CONFIRM with Michael — representative 10-yr rate for estimates
    sbaTermYears: 10, // CONFIRM
    realEstateRate: 0.095, // CONFIRM
    realEstateYears: 25 // CONFIRM
  },
  dscr: {
    /* /dscr-calculator deliberately shows NO thresholds (decided by the
       business). A magnet that displays these needs the human's sign-off. */
    targetLenderDSCR: 1.25, // CONFIRM — what lenders commonly look for
    strongDSCR: 1.5, // CONFIRM
    sellerRangeLowDSCR: 1.35 // CONFIRM — conservative end of the seller's financeable range (handoff 09)
  },
  acquisition: {
    defaultDownPaymentPct: 0.1, // VERIFY current SBA equity-injection rules
    defaultFeesPct: 0.03, // CONFIRM — closing + guaranty fee estimate
    defaultBuyerSalary: 80000, // CONFIRM
    sellerNoteRate: 0.06, // CONFIRM — default for a seller note that isn't on standby
    sellerNoteYears: 10, // CONFIRM
    sellerSlightlyAbovePct: 0.1 // CONFIRM — asking up to 10% over the range reads "slightly above" (handoff 09)
  },
  paymentRelief: {
    /* Payments per month. Daily/weekly are the business's round figures, the
       same as MCA_MULTIPLIER in lib/dscr/calc.ts (DSCR calculator, debt schedule). */
    monthlyFactor: { daily: 22, weekly: 4, biweekly: 26 / 12, monthly: 1 },
    /* Share of monthly revenue going to these payments. Shown on the free
       teaser (approved by the human); CONFIRM the cut-offs with Michael. */
    heavyPct: 0.1,
    criticalPct: 0.2,
    /* The refinance illustration (03), decided by Michael: 3-7 year terms,
       rates 10-20%+ depending on the business. The RATES ARE NEVER SHOWN (no
       promises); they only set the range's ends: lowest rate over the longest
       term, highest rate over the shortest. NOT an SBA term: SBA 7(a) can't
       refinance an active MCA. */
    rateLow: 0.1,
    rateHigh: 0.2,
    termYearsMin: 3,
    termYearsMax: 7,
    /* Michael: under 2 years in business, refinancing usually isn't possible. */
    minYearsInBusiness: 2
  },
  sellerCTA: 'michael-call' as 'michael-call' | 'partner-broker', // decided 2026-12-08: michael-call (handoffs 09, 10)
  /* Michael's personal GHL calendar (the homepage's). CONFIRM: the round-robin
     page /book-rr is the alternative if leads should reach whoever is free. */
  bookingUrl: 'https://api.leadconnectorhq.com/widget/booking/hNVlyN1rtNcxpWkSshP8',
  /* magnetId -> video embed URL. Missing or null shows the "A note from Michael" card. */
  michaelVideos: {} as Record<string, string | null>
} as const;

export const DISCLAIMER =
  'Estimates only, based on the information you entered and general lending assumptions. This is not a loan offer, approval, or commitment. KIBA does not originate loans or make credit decisions.';

export const MICHAEL = {
  name: 'Michael Sylkatis',
  role: 'Founder & Principal Advisor', // verbatim from app/meet-our-team/team-data.ts
  photo: '/advisors/img/michael-sylkatis.jpg'
};
