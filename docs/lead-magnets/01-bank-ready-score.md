# Handoff 01 — The Bank-Ready Score

## Context
KIBA (Kingdom Impact Business Advisors, kibadvisors.com) helps business owners get bank-ready financing. Brand: "Clarity first. Capital second. Stewardship always." Honest, anti-predatory. **Read `docs/lead-magnets/00-shared-foundation.md` and `FOUNDATION-NOTES.md` first** and reuse ToolShell, ResultsGate, LeadCaptureForm, the GHL integration, config, analytics, PDF template, ThankYouPanel and Disclaimer.

## Goal
KIBA's flagship lead magnet. A 10-question, ~3-minute assessment that scores how ready a business is for bank/SBA financing and gives an honest tier with next steps. It captures owners who are ready now AND those who aren't yet (future pipeline).

- **Route:** `/bank-ready-score`
- **Magnet id:** `bank-ready-score`

## Landing page copy
- **Headline:** Will a bank say yes? Find out before you apply.
- **Subhead:** 10 questions. 3 minutes. No credit pull. An honest answer from lenders with 25+ years at the table.
- **Bullets:**
  - See your score across the four things lenders weigh most
  - Get the 3 fixes that would most improve your terms
  - Know which financing paths fit your business today
- **CTA:** Get My Bank-Ready Score

## Questions and scoring
Four pillars, 25 points each, total 100. Put all weights and option text in a config/data file, not inline logic.

**Cash Flow (25)**
1. *How long has the business been operating?* <1 yr: 0 · 1–2 yrs: 3 · 2–5 yrs: 6 · 5+ yrs: 8
2. *Did the business show a profit on its last two tax returns?* Both years: 12 · One year: 6 · Neither / not sure: 0
3. *Revenue over the past 12 months is…* Growing: 5 · Flat: 3 · Declining: 0

**Credit (25)**
4. *Your personal credit score is roughly…* 720+: 15 · 680–719: 11 · 640–679: 6 · Below 640: 2 · Not sure: 4
5. *How are your current business debt payments made?* (multi-select) No business debt / monthly only: 10 · Any weekly: 4 · Any daily: 0 → if weekly or daily selected, set `flag_mca = true`

**Records (25)**
6. *Who keeps your books?* CPA/bookkeeper, current: 10 · Me, and they're current: 6 · They're behind: 2 · No real books: 0
7. *Are your last two years of business and personal tax returns filed?* Yes: 10 · On extension / one missing: 4 · No: 0
8. *Could you produce a current P&L and balance sheet within a week?* Yes: 5 · No / not sure: 0

**Purpose (25)**
9. *What is the money for?* Buying a business / equipment / real estate / expansion: 12 · Working capital to grow: 9 · Refinancing existing debt: 8 · Covering a shortfall or payroll: 3
10. *When do you need it?* 30–90 days: 8 · 90+ days / planning ahead: 7 · This week / ASAP: 2

**Supporting inputs (not scored directly, used for ratio + routing):**
- Annual revenue (bands: <$250K, $250K–$500K, $500K–$1M, $1M–$3M, $3M–$10M, $10M+)
- Amount needed (bands: <$100K, $100K–$250K, $250K–$500K, $500K–$1M, $1M–$5M, $5M+)
- Amount vs revenue (use band midpoints): ≤50% of revenue → +0 adjustment · 50–100% → −3 from Purpose · >100% → −5 from Purpose (floor pillar at 0)

Total question count shown to user can be 12 (10 scored + 2 supporting). Update copy to "12 quick questions" if so.

## Tiers
- **75–100 → `bank-ready`** — "You're in a strong position."
- **50–74 → `almost-there`** — "A few fixes could change your terms."
- **0–49 → `build-first`** — "Borrowing now could cost you. Here's a better path."

**Caps:** credit "Below 640" or time in business "<1 yr" caps the tier at `almost-there`. Tax returns "No" caps at `build-first`.

## Results
**Teaser (no email):** tier name + one-sentence summary, overall score as a dial/number, four pillar progress bars.

**Unlocked (after email):**
- **Your top 3 fixes:** the three lowest-scoring answers relative to max, each mapped to a plain-English fix. Write a fix message for every non-max answer option. Examples:
  - Books behind → "Get your books current. Lenders read clean, recent financials as a sign of a well-run business, and it's often the single biggest fix."
  - Tax returns not filed → "File any outstanding returns first. Most bank and SBA lenders can't move forward without them."
  - Daily/weekly payments → "Your current payment structure may be squeezing cash flow. See whether longer-term financing could ease it." (link to `/payment-relief-check`)
  - Shortfall/payroll purpose → "Borrowing to cover a shortfall often deepens it. Let's look at what's driving the gap first."
- **Paths that likely fit:** map purpose + tier to KIBA's solution pages (SBA loans, acquisition loans, term loans, equipment, CRE, lines of credit) with links.
- **Next step by tier:**
  - `bank-ready`: "Let's find the right lender." → booking CTA, primary.
  - `almost-there`: "Talk through your fixes with Michael" → booking CTA + "Your full report is in your inbox."
  - `build-first`: "Your 90-day Get Bank-Ready plan is on its way" (the GHL email course) + softer booking CTA.
- If `flag_mca`: show a callout card linking to the Payment Relief Check regardless of tier.

## Lead capture and routing
- Tags: `lm:bank-ready-score`, `tier:<tier>`, `flag:mca` if applicable.
- Priority: `bank-ready` or `flag_mca` → `priority:hot`; `almost-there` → `priority:warm`; `build-first` → `priority:nurture`.
- Custom fields: score, each pillar score, every answer, revenue band, amount band.
- PDF report: tier, score, pillar bars, top 3 fixes, fitting paths, next step, Michael's note, disclaimer.

## Content to draft for GHL (put in `docs/lead-magnets/content/01-emails.md` for review, don't wire)
"Get Bank-Ready in 90 Days" course, 6 emails from Michael, plain text: (1) your report + what your tier means, (2) cleaning up your books, (3) tax returns and why lenders care, (4) credit — what moves it, (5) sizing a loan your cash flow can carry, (6) check-in + retake the score.

## Acceptance criteria
- All 12 questions work on mobile with one question per screen.
- Scoring, caps, and tiers match this spec (write unit tests for the scoring function covering each tier boundary and each cap).
- Teaser shows without email; full report only after capture; PDF generated and emailed/downloadable.
- Contact appears in GHL with correct tags and fields.
- Analytics events fire.

## Questions to ask before building
1. Should the tool ask for business name and industry too (useful for follow-up, but adds friction)?
2. Is the "Get Bank-Ready" email course already set up in GHL, or should the result page just promise "next steps by email" for now?
