# Handoff 03 — The Payment Relief Check (MCA Exit Plan)

## Context
KIBA (kibadvisors.com) positions itself against predatory short-term debt — testimonials praise Michael for steering owners away from MCAs. The site has a `/debt-schedule` tool where owners list their debts. **Read `00-shared-foundation.md` and `FOUNDATION-NOTES.md` first.** Reuse the debt-schedule's debt-entry UI if practical.

## Goal
For owners stuck with daily/weekly merchant cash advance or short-term payments: show them the true monthly cost of their current payments, compared with an illustrative longer-term structure. These are KIBA's hottest leads — follow-up speed matters most here.

- **Route:** `/payment-relief-check`
- **Magnet id:** `payment-relief-check`

## Landing copy
- **Headline:** Daily payments eating your cash flow? See what your month could look like.
- **Subhead:** List your current advances and loans. See your real monthly cost in 2 minutes — and whether there's a better structure. No credit pull.
- **Bullets:**
  - See every payment added up into one honest monthly number
  - Compare it with what longer-term financing could look like
  - Get a straight answer from an advisor who doesn't sell MCAs
- **CTA:** Check My Payments
- Tone: empathetic, never shaming. "This happens to good businesses."

## Inputs
1. **Monthly revenue** (approximate, single number).
2. **Repeatable debt rows** (add/remove), each with:
   - Name/funder (optional, free text)
   - Type: MCA / short-term loan / other
   - Remaining balance ($)
   - Payment amount ($)
   - Frequency: daily (business days) / weekly / bi-weekly / monthly

## Calculation (all constants in config)
```
monthlyFactor = { daily: 21.67, weekly: 4.33, biweekly: 2.17, monthly: 1 }
monthlyPayment_row = payment * monthlyFactor[frequency]
totalMonthly = Σ monthlyPayment_row
totalBalance = Σ balance
pctOfRevenue = totalMonthly / monthlyRevenue

// Illustrative comparison
i = rates.consolidationRate / 12 ; n = rates.sbaTermYears * 12
illustrativeMonthly = totalBalance * i / (1 - (1 + i)^-n)
monthlyDifference = totalMonthly - illustrativeMonthly
annualDifference  = monthlyDifference * 12
```
If `monthlyDifference <= 0` (rare), don't show savings; show "Your current structure may already be reasonable — but let's confirm."

## Results
**Teaser (no email):**
- Big number: "You're sending **$18,400/month** to your current advances and loans."
- "That's **27%** of your monthly revenue."
- A severity indicator for pctOfRevenue: <10% manageable · 10–20% heavy · 20%+ critical.

**Gated:** the comparison. "With a longer-term structure, the same balance could look like about **$6,100/month**" → CTA "Show me my full comparison."

**Unlocked:**
- Side-by-side: current monthly vs illustrative monthly, monthly and annual difference, simple bar chart.
- Required, prominent caveat: "Illustrative only. Whether consolidation is possible depends on your business's eligibility, the lender, and program rules. Many owners do qualify for better structures — let's find out if you do."
- Primary CTA: "Talk to Michael this week" (booking). Optional phone ask with copy: "Want us to call you today?"
- Testimonial block: use the testimonial about other bankers pushing MCAs (from existing testimonials data).

## Lead capture
- Tags: `lm:payment-relief-check`, `flag:mca`, `severity:<manageable|heavy|critical>`. **Always `priority:hot`.**
- Custom fields: monthly revenue, each debt row, totals, % of revenue, illustrative difference.
- Phone strongly encouraged (still optional).

## Acceptance criteria
- Debt rows add/remove cleanly on mobile; at least 1 row required.
- Unit tests for frequency conversion and amortization.
- Caveat always rendered with comparison (web + PDF).
- GHL contact tagged hot; analytics fire.

## Questions to ask before building
1. Can I reuse the debt-entry component from `/debt-schedule`?
2. Should completed submissions also generate the debt schedule document the existing tool produces? (Nice bonus if easy.)
3. Confirm `consolidationRate` default with Michael.
