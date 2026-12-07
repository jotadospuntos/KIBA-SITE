# Handoff 02 — DSCR Calculator → Borrowing Power Report

## Context
KIBA (kibadvisors.com) already has a free DSCR calculator at `/dscr-calculator` (inputs from tax return: net income, interest, depreciation → EBITDA; annual debt service → DSCR). **Read `00-shared-foundation.md` and `FOUNDATION-NOTES.md` first** and reuse the shared components.

## Goal
Upgrade the existing calculator, don't replace it. Keep the DSCR result free. Add the number owners actually want — **how much they could likely borrow** — behind an email gate, with a branded PDF report.

- **Route:** keep `/dscr-calculator`
- **Magnet id:** `dscr-borrowing-power`

## Step 1
Read the current calculator implementation. Confirm exactly what "annual debt service" represents in it (existing debt only, or including a proposed loan). If ambiguous, split the input into:
- **Current annual debt payments** (existing loans, leases, etc.)
- (optional) **Proposed new loan payment**, if they already have an offer

## Calculation
Use `leadMagnetConfig` for all assumptions.
```
EBITDA = netIncome + interest + depreciation + amortization (add amortization if not already an input)
DSCR_current = EBITDA / currentAnnualDebtService   (if currentAnnualDebtService = 0, show "No existing debt service")

maxAnnualDebtService = EBITDA / dscr.targetLenderDSCR     // 1.25 default
availableForNewDebt   = maxAnnualDebtService - currentAnnualDebtService
monthlyCapacity       = availableForNewDebt / 12
i = rates.sbaTermRate / 12 ; n = rates.sbaTermYears * 12
borrowingPower = monthlyCapacity * (1 - (1 + i)^-n) / i    // present value of payment stream
```
- If `availableForNewDebt <= 0`: no borrowing power number. Message: "Right now your cash flow is fully committed to existing payments. That's useful to know before you apply — and there may be ways to restructure. Let's talk." Tag `flag:over-leveraged`, priority warm.
- Round borrowing power down to the nearest $5,000. Show it as "roughly $X" — also show a range (±10%).

## DSCR interpretation bands
- < 1.0: "Your cash flow doesn't currently cover your debt payments."
- 1.0–1.24: "Below what most lenders look for."
- 1.25–1.49: "In the range lenders commonly look for."
- 1.5+: "Strong. Lenders will like this."

## Results
**Free (as today):** DSCR + interpretation band + the existing example breakdown.

**Gated:** "Your cash flow may support roughly **$410,000** in new term debt." (blurred until unlock) — CTA: "Email me my Borrowing Power Report."

**Unlocked:**
- Borrowing power + range, with the assumptions shown transparently ("based on a 10-year term at ~10.5% and a 1.25x coverage target").
- "What would raise it": higher reported income, paying off small high-payment debts, longer terms on existing debt.
- Next step: book with Michael. Secondary: "Not sure you're ready? Take the Bank-Ready Score" (`/bank-ready-score`).

## Landing copy updates
- Headline: **Know your DSCR before a lender does — and how much you can borrow.**
- Keep existing bullets; add "See your estimated borrowing power."

## Lead capture
- Tags: `lm:dscr-borrowing-power`, `tier:strong|in-range|below|under-1`. Priority: in-range or strong with borrowing power ≥ $100K → hot; else warm.
- Custom fields: all inputs, DSCR, borrowing power.

## Acceptance criteria
- Existing calculator behavior and URL preserved (no SEO/link breakage).
- Unit tests for the PV formula, the zero-debt case, and the over-leveraged case.
- Gate, PDF, GHL tagging, analytics all working.

## Questions to ask before building
1. Does the current calculator collect any contact info today? If yes, where does it go?
2. Confirm rate and term defaults with Michael (config).
